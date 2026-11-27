/**
 * Formas que recibe el admin (filas validadas + id) y valores por defecto.
 * Se usan en las páginas .astro (servidor) para pasar props tipadas a las islas.
 */
import {
  experienceRowSchema,
  homeContentRowSchema,
  projectRowSchema,
  siteSettingsRowSchema,
  type ExperienceRow,
  type HomeContentRow,
  type ProjectRow,
  type SectionCopyInput,
  type SiteSettingsRow,
} from '@lib/cms/schemas';

export interface ProjectRecord extends ProjectRow {
  id: string;
}

export interface ExperienceRecord extends ExperienceRow {
  id: string;
}

export function emptyProject(sortOrder: number): ProjectRow {
  return {
    slug: '',
    title: '',
    category: '',
    period: '',
    summary: '',
    description: null,
    highlights: [],
    tags: [],
    metrics: [],
    featured: false,
    visual: 'marketplace',
    image: null,
    link: null,
    sort_order: sortOrder,
    published: false,
  };
}

const emptySection = (index: string): SectionCopyInput => ({ index, eyebrow: '', title: '', lead: '' });

export function emptyHomeContent(): HomeContentRow {
  return {
    stats: [],
    about: { ...emptySection('01'), paragraphs: [], codeFileName: '', codeComment: '' },
    code_stack: [],
    work: emptySection('02'),
    experience_section: emptySection('03'),
    stack_section: emptySection('04'),
    stack_rows: [],
    capabilities: [],
    contact: emptySection('05'),
    contact_ctas: [],
  };
}

export function emptySiteSettings(): SiteSettingsRow {
  return {
    first_name: '',
    last_name: '',
    monogram: '',
    role: '',
    tagline: '',
    availability: '',
    location: '',
    timezone: '',
    email: '',
    focus: [],
    spoken_languages: [],
    portrait: null,
    resume: null,
    social: [],
    nav: [],
    seo: { title: '', description: '', ogImage: null },
  };
}

/** Resultado de parsear lo que hay en BD; si es inválido se devuelve el aviso y un valor usable */
export interface Loaded<T> {
  value: T;
  warning: string | null;
}

function load<T>(parse: () => T, fallback: () => T, what: string): Loaded<T> {
  try {
    return { value: parse(), warning: null };
  } catch {
    return { value: fallback(), warning: `Stored ${what} did not match the expected shape; the form starts from defaults.` };
  }
}

export function loadProject(row: unknown): Loaded<ProjectRecord> | null {
  if (!row || typeof row !== 'object' || !('id' in row) || typeof row.id !== 'string') return null;
  const id = row.id;
  return load(
    () => ({ id, ...projectRowSchema.parse(row) }),
    () => ({ id, ...emptyProject(0) }),
    'project',
  );
}

export function loadProjects(rows: unknown[]): ProjectRecord[] {
  return rows.flatMap((row) => {
    const loaded = loadProject(row);
    return loaded && !loaded.warning ? [loaded.value] : [];
  });
}

export function loadExperiences(rows: { id: string }[]): ExperienceRecord[] {
  return rows.flatMap((row) => {
    const parsed = experienceRowSchema.safeParse(row);
    return parsed.success ? [{ id: row.id, ...parsed.data }] : [];
  });
}

export function loadHomeContent(row: unknown): Loaded<HomeContentRow> {
  return load(() => homeContentRowSchema.parse(row), emptyHomeContent, 'home content');
}

export function loadSiteSettings(row: unknown): Loaded<SiteSettingsRow> {
  return load(() => siteSettingsRowSchema.parse(row), emptySiteSettings, 'site settings');
}
