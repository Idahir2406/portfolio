/**
 * Esquemas Zod de lo que se GUARDA en Supabase (filas + columnas jsonb).
 * Única fuente de validación: los usa el proveedor (lectura) y el admin (escritura).
 * Los tipos de dominio que consumen los componentes siguen en ./types.ts.
 */
import { z } from 'zod';
import type { ProjectVisual } from './types';

export const PROJECT_VISUALS = ['marketplace', 'map-list', 'translations', 'access', 'calendar'] as const;
// Garantiza en compilación que la lista coincide con el contrato de dominio.
type AssertEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
const _visualsMatch: AssertEqual<(typeof PROJECT_VISUALS)[number], ProjectVisual> = true;
void _visualsMatch;

export const STACK_VARIANTS = ['sans', 'serif'] as const;

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const text = z.string().trim();
const required = (label: string) => text.min(1, { error: `${label} is required` });

export const linkSchema = z.object({
  label: required('Label'),
  href: required('URL'),
  external: z.boolean().optional(),
});

export const statSchema = z.object({
  value: required('Value'),
  label: required('Label'),
});

export const sectionCopySchema = z.object({
  index: text,
  eyebrow: text,
  title: required('Title'),
  lead: text.optional(),
});

/** Referencia a un objeto del bucket `media` (se guarda la ruta, no la URL) */
export const mediaRefSchema = z.object({
  path: required('File'),
  alt: required('Alt text'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const spokenLanguageSchema = z.object({
  code: required('Code'),
  level: text,
  label: required('Label'),
});

export const seoSchema = z.object({
  title: required('SEO title'),
  description: text,
  ogImage: mediaRefSchema.nullish(),
});

export const aboutSchema = sectionCopySchema.extend({
  paragraphs: z.array(text),
  codeFileName: text,
  codeComment: text,
});

export const codeStackSchema = z.object({
  key: required('Key'),
  items: z.array(text),
});

export const stackRowSchema = z.object({
  items: z.array(text),
  variant: z.enum(STACK_VARIANTS),
  reverse: z.boolean().optional(),
});

export const capabilitySchema = z.object({
  index: text,
  title: required('Title'),
  description: text,
});

export const siteSettingsRowSchema = z.object({
  first_name: required('First name'),
  last_name: required('Last name'),
  monogram: text,
  role: text,
  tagline: text,
  availability: text,
  location: text,
  timezone: text,
  email: z.union([z.email({ error: 'Invalid email' }), z.literal('')]),
  focus: z.array(text),
  spoken_languages: z.array(spokenLanguageSchema),
  portrait: mediaRefSchema.nullable(),
  resume: linkSchema.nullable(),
  social: z.array(linkSchema),
  nav: z.array(linkSchema),
  seo: seoSchema,
});

export const homeContentRowSchema = z.object({
  stats: z.array(statSchema),
  about: aboutSchema,
  code_stack: z.array(codeStackSchema),
  work: sectionCopySchema,
  experience_section: sectionCopySchema,
  stack_section: sectionCopySchema,
  stack_rows: z.array(stackRowSchema),
  capabilities: z.array(capabilitySchema),
  contact: sectionCopySchema,
  contact_ctas: z.array(linkSchema),
});

export const projectRowSchema = z.object({
  slug: text.regex(SLUG_PATTERN, { error: 'Use lowercase letters, numbers and single dashes' }),
  title: required('Title'),
  category: text,
  period: text,
  summary: text,
  description: text.nullable(),
  highlights: z.array(text),
  tags: z.array(text),
  metrics: z.array(statSchema),
  featured: z.boolean(),
  visual: z.enum(PROJECT_VISUALS),
  image: mediaRefSchema.nullable(),
  link: linkSchema.nullable(),
  sort_order: z.number().int(),
  published: z.boolean(),
});

export const experienceRowSchema = z.object({
  company: required('Company'),
  role: text,
  period: text,
  location: text,
  sort_order: z.number().int(),
  published: z.boolean(),
});

export type LinkInput = z.infer<typeof linkSchema>;
export type StatInput = z.infer<typeof statSchema>;
export type SectionCopyInput = z.infer<typeof sectionCopySchema>;
export type MediaRef = z.infer<typeof mediaRefSchema>;
export type SpokenLanguageInput = z.infer<typeof spokenLanguageSchema>;
export type SeoInput = z.infer<typeof seoSchema>;
export type AboutInput = z.infer<typeof aboutSchema>;
export type CodeStackInput = z.infer<typeof codeStackSchema>;
export type StackRowInput = z.infer<typeof stackRowSchema>;
export type CapabilityInput = z.infer<typeof capabilitySchema>;
export type SiteSettingsRow = z.infer<typeof siteSettingsRowSchema>;
export type HomeContentRow = z.infer<typeof homeContentRowSchema>;
export type ProjectRow = z.infer<typeof projectRowSchema>;
export type ExperienceRow = z.infer<typeof experienceRowSchema>;

/** Convierte un ZodError en un mensaje corto legible para el admin */
export function formatZodError(error: z.ZodError): string {
  return error.issues
    .slice(0, 4)
    .map((issue) => (issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message))
    .join(' · ');
}
