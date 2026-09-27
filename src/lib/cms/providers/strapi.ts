/**
 * Proveedor Strapi (v5, compatible con respuestas v4).
 *
 * Modelo esperado en Strapi (ver /cms/strapi):
 *   Single types:     global, home
 *   Collection types: projects, experiences
 *
 * Activar con:  CMS_PROVIDER=strapi  STRAPI_URL=...  STRAPI_TOKEN=...
 */
import type {
  Capability,
  CodeStack,
  ContentProvider,
  Experience,
  Link,
  Media,
  Portfolio,
  Project,
  ProjectVisual,
  SectionCopy,
  StackRow,
  Stat,
} from '../types';

interface StrapiOptions {
  url: string;
  token?: string;
}

type Json = Record<string, any>;

const VISUALS: ProjectVisual[] = ['marketplace', 'map-list', 'translations', 'access', 'calendar'];

/** Aplana la forma v4 ({ data: { attributes } }) a la forma v5 (plana) */
function flatten(value: any): any {
  if (Array.isArray(value)) return value.map(flatten);
  if (value && typeof value === 'object') {
    if ('data' in value && Object.keys(value).length <= 2) return flatten(value.data);
    const base = value.attributes ? { id: value.id, ...value.attributes } : value;
    return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, flatten(v)]));
  }
  return value;
}

const list = <T = string>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

export function createStrapiProvider({ url, token }: StrapiOptions): ContentProvider {
  const baseUrl = url.replace(/\/$/, '');

  async function request<T = Json>(path: string): Promise<T> {
    const response = await fetch(`${baseUrl}/api/${path}`, {
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) {
      throw new Error(`Strapi ${response.status} ${response.statusText} → /api/${path}`);
    }
    const json = await response.json();
    return flatten(json.data) as T;
  }

  /* ---------------- Mappers ---------------- */

  const toMedia = (m: Json | null | undefined, fallbackAlt = ''): Media | null => {
    if (!m?.url) return null;
    return {
      url: m.url.startsWith('http') ? m.url : `${baseUrl}${m.url}`,
      alt: m.alternativeText ?? fallbackAlt,
      width: m.width ?? undefined,
      height: m.height ?? undefined,
    };
  };

  const toLink = (l: Json | null | undefined): Link | null =>
    l?.href ? { label: l.label ?? '', href: l.href, external: Boolean(l.external) } : null;

  const toLinks = (items: unknown): Link[] =>
    list<Json>(items).map(toLink).filter((l): l is Link => l !== null);

  const toStat = (s: Json): Stat => ({ value: String(s.value ?? ''), label: s.label ?? '' });

  const toSection = (s: Json | null | undefined): SectionCopy => ({
    index: s?.index ?? '',
    eyebrow: s?.eyebrow ?? '',
    title: s?.title ?? '',
    lead: s?.lead ?? undefined,
  });

  const toProject = (p: Json): Project => ({
    slug: p.slug,
    title: p.title,
    category: p.category ?? '',
    period: p.period ?? '',
    summary: p.summary ?? '',
    description: p.description ?? undefined,
    highlights: list(p.highlights),
    tags: list(p.tags),
    metrics: list<Json>(p.metrics).map(toStat),
    featured: Boolean(p.featured),
    visual: VISUALS.includes(p.visual) ? p.visual : 'marketplace',
    image: toMedia(p.image, p.title),
    link: toLink(p.link),
    order: Number(p.order ?? 0),
  });

  const toExperience = (e: Json): Experience => ({
    company: e.company,
    role: e.role,
    period: e.period,
    location: e.location ?? '',
    order: Number(e.order ?? 0),
  });

  return {
    name: 'strapi',
    async getPortfolio(): Promise<Portfolio> {
      const [global, home, projects, experiences] = await Promise.all([
        request<Json>('global?populate=*'),
        request<Json>('home?populate=*'),
        request<Json[]>('projects?populate=*&sort=order:asc&pagination[pageSize]=100'),
        request<Json[]>('experiences?sort=order:asc&pagination[pageSize]=100'),
      ]);

      return {
        site: {
          firstName: global.firstName,
          lastName: global.lastName,
          monogram: global.monogram,
          role: global.role,
          tagline: global.tagline,
          availability: global.availability,
          location: global.location,
          timezone: global.timezone,
          email: global.email,
          focus: list(global.focus),
          spokenLanguages: list(global.spokenLanguages),
          portrait: toMedia(global.portrait, `${global.firstName} ${global.lastName}`),
          resume: toLink(global.resume),
          social: toLinks(global.social),
          nav: toLinks(global.nav),
          seo: {
            title: global.seo?.metaTitle ?? '',
            description: global.seo?.metaDescription ?? '',
            ogImage: toMedia(global.seo?.shareImage)?.url,
          },
        },
        stats: list<Json>(home.stats).map(toStat),
        about: {
          ...toSection(home.about),
          paragraphs: list(home.about?.paragraphs),
          codeFileName: home.about?.codeFileName ?? 'engineer.ts',
          codeComment: home.about?.codeComment ?? '',
        },
        codeStack: list<CodeStack>(home.codeStack).map((c) => ({ key: c.key, items: list(c.items) })),
        work: toSection(home.work),
        projects: projects.map(toProject),
        experienceSection: toSection(home.experienceSection),
        experience: experiences.map(toExperience),
        stackSection: toSection(home.stackSection),
        stackRows: list<Json>(home.stackRows).map(
          (r): StackRow => ({
            items: list(r.items),
            variant: r.variant === 'serif' ? 'serif' : 'sans',
            reverse: Boolean(r.reverse),
          }),
        ),
        capabilities: list<Capability>(home.capabilities),
        contact: { ...toSection(home.contact), ctas: toLinks(home.contactCtas) },
      };
    },
  };
}
