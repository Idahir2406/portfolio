import type { ContentProvider, Experience, Link, Media, Portfolio, Project, SiteSettings } from '../types';
import {
  experienceRowSchema,
  homeContentRowSchema,
  projectRowSchema,
  siteSettingsRowSchema,
  type LinkInput,
  type MediaRef,
} from '../schemas';
import type { SupabaseConfig } from '@lib/supabase/config';
import { createSupabaseAnonClient, type TypedSupabaseClient } from '@lib/supabase/server';
import { mediaPublicUrl, resolveHref } from '@lib/supabase/storage';

function toMedia(client: TypedSupabaseClient, ref: MediaRef | null | undefined): Media | null {
  if (!ref) return null;
  return { url: mediaPublicUrl(client, ref.path), alt: ref.alt, width: ref.width, height: ref.height };
}

function toLink(client: TypedSupabaseClient, link: LinkInput): Link {
  return { label: link.label, href: resolveHref(client, link.href), external: link.external };
}

/** Lanza si Supabase devolvió error: el index.ts hace fallback al contenido local */
function unwrap<T>(result: { data: T | null; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`[supabase] ${what}: ${result.error.message}`);
  if (result.data === null) throw new Error(`[supabase] ${what}: sin datos`);
  return result.data;
}

/**
 * Lee el contenido publicado con un cliente anónimo (RLS solo expone lo
 * publicado) y lo traduce al modelo de dominio. Las columnas jsonb se
 * validan con Zod: si algo viene corrupto, falla y se usa el contenido local.
 */
export function createSupabaseProvider(config: SupabaseConfig): ContentProvider {
  return {
    name: 'supabase',
    async getPortfolio(): Promise<Portfolio> {
      const client = createSupabaseAnonClient(config);

      const [siteRes, homeRes, projectsRes, experiencesRes] = await Promise.all([
        client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        client.from('home_content').select('*').eq('id', 1).maybeSingle(),
        client.from('projects').select('*').eq('published', true).order('sort_order'),
        client.from('experiences').select('*').eq('published', true).order('sort_order'),
      ]);

      const siteRow = siteSettingsRowSchema.parse(unwrap(siteRes, 'site_settings'));
      const home = homeContentRowSchema.parse(unwrap(homeRes, 'home_content'));
      const projectRows = projectRowSchema.array().parse(unwrap(projectsRes, 'projects'));
      const experienceRows = experienceRowSchema.array().parse(unwrap(experiencesRes, 'experiences'));

      const site: SiteSettings = {
        firstName: siteRow.first_name,
        lastName: siteRow.last_name,
        monogram: siteRow.monogram,
        role: siteRow.role,
        tagline: siteRow.tagline,
        availability: siteRow.availability,
        location: siteRow.location,
        timezone: siteRow.timezone,
        email: siteRow.email,
        focus: siteRow.focus,
        spokenLanguages: siteRow.spoken_languages,
        portrait: toMedia(client, siteRow.portrait),
        resume: siteRow.resume ? toLink(client, siteRow.resume) : null,
        social: siteRow.social.map((l) => toLink(client, l)),
        nav: siteRow.nav.map((l) => toLink(client, l)),
        seo: {
          title: siteRow.seo.title,
          description: siteRow.seo.description,
          ogImage: siteRow.seo.ogImage ? mediaPublicUrl(client, siteRow.seo.ogImage.path) : undefined,
        },
      };

      const projects: Project[] = projectRows.map((row) => ({
        slug: row.slug,
        title: row.title,
        category: row.category,
        period: row.period,
        summary: row.summary,
        description: row.description ?? undefined,
        highlights: row.highlights,
        tags: row.tags,
        metrics: row.metrics,
        featured: row.featured,
        visual: row.visual,
        image: toMedia(client, row.image),
        link: row.link ? toLink(client, row.link) : null,
        order: row.sort_order,
      }));

      const experience: Experience[] = experienceRows.map((row) => ({
        company: row.company,
        role: row.role,
        period: row.period,
        location: row.location,
        order: row.sort_order,
      }));

      return {
        site,
        stats: home.stats,
        about: home.about,
        codeStack: home.code_stack,
        work: home.work,
        projects,
        experienceSection: home.experience_section,
        experience,
        stackSection: home.stack_section,
        stackRows: home.stack_rows,
        capabilities: home.capabilities,
        contact: { ...home.contact, ctas: home.contact_ctas.map((l) => toLink(client, l)) },
      };
    },
  };
}
