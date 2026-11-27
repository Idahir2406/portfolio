/**
 * Modelo de dominio del portafolio.
 * Es independiente de la fuente de datos: tanto el proveedor local como
 * Supabase deben devolver exactamente estas formas.
 *
 * Convención de énfasis: en títulos, el texto entre *asteriscos* se
 * renderiza en cursiva atenuada ("Products I've *built*").
 */

export interface Media {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface Link {
  label: string;
  href: string;
  external?: boolean;
}

export interface Stat {
  value: string;
  label: string;
}

export interface SectionCopy {
  /** Número/índice visible, p. ej. "01" */
  index: string;
  eyebrow: string;
  title: string;
  lead?: string;
}

export interface SiteSettings {
  firstName: string;
  lastName: string;
  monogram: string;
  role: string;
  tagline: string;
  availability: string;
  location: string;
  timezone: string;
  email: string;
  focus: string[];
  spokenLanguages: { code: string; level: string; label: string }[];
  portrait: Media | null;
  resume: Link | null;
  social: Link[];
  seo: { title: string; description: string; ogImage?: string };
  nav: Link[];
}

export interface AboutContent extends SectionCopy {
  paragraphs: string[];
  /** Nombre de archivo mostrado en la ventana de código */
  codeFileName: string;
  codeComment: string;
}

/** Visuales ilustrativos disponibles cuando un proyecto no tiene captura */
export type ProjectVisual =
  | 'marketplace'
  | 'map-list'
  | 'translations'
  | 'access'
  | 'calendar';

export interface Project {
  slug: string;
  title: string;
  category: string;
  period: string;
  summary: string;
  description?: string;
  highlights: string[];
  tags: string[];
  metrics: Stat[];
  featured: boolean;
  visual: ProjectVisual;
  image: Media | null;
  link: Link | null;
  order: number;
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  location: string;
  order: number;
}

export interface StackRow {
  items: string[];
  variant: 'sans' | 'serif';
  reverse?: boolean;
}

export interface Capability {
  index: string;
  title: string;
  description: string;
}

export interface CodeStack {
  key: string;
  items: string[];
}

export interface ContactContent extends SectionCopy {
  ctas: Link[];
}

export interface Portfolio {
  site: SiteSettings;
  stats: Stat[];
  about: AboutContent;
  codeStack: CodeStack[];
  work: SectionCopy;
  projects: Project[];
  experienceSection: SectionCopy;
  experience: Experience[];
  stackSection: SectionCopy;
  stackRows: StackRow[];
  capabilities: Capability[];
  contact: ContactContent;
}

/** Contrato que cualquier fuente de contenido debe implementar */
export interface ContentProvider {
  readonly name: string;
  getPortfolio(): Promise<Portfolio>;
}
