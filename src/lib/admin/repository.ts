/**
 * Escrituras del admin con el cliente del navegador. RLS (`private.is_admin()`)
 * es la autorización real: aunque alguien manipule el JS, Postgres rechaza.
 * Tras cada escritura se pide invalidar la caché CDN del sitio público.
 */
import { getBrowserSupabase } from '@lib/supabase/browser';
import type { Json } from '@lib/supabase/database.types';
import type { ExperienceRow, HomeContentRow, ProjectRow, SiteSettingsRow } from '@lib/cms/schemas';
import { requestRevalidate } from './revalidate';

type SortableTable = 'projects' | 'experiences';

/** Los jsonb se tipan como `Json`; nuestras formas validadas son JSON serializable */
const asJson = <T>(value: T): Json => value as unknown as Json;

function check(error: { message: string; code?: string } | null, action: string): void {
  if (!error) return;
  if (error.code === '23505') throw new Error(`${action}: that slug is already in use.`);
  if (error.code === '42501') throw new Error(`${action}: permission denied (are you still signed in as admin?).`);
  throw new Error(`${action}: ${error.message}`);
}

/** Con RLS, un UPDATE/DELETE no autorizado no falla: afecta 0 filas. Se detecta aquí. */
function expectRows(data: readonly unknown[] | null, action: string): void {
  if (!data || data.length === 0) throw new Error(`${action}: nothing was changed (row missing or not allowed).`);
}

function projectPayload(row: ProjectRow) {
  return {
    ...row,
    metrics: asJson(row.metrics),
    image: row.image ? asJson(row.image) : null,
    link: row.link ? asJson(row.link) : null,
  };
}

export async function createProject(row: ProjectRow): Promise<string> {
  const { data, error } = await getBrowserSupabase().from('projects').insert(projectPayload(row)).select('id').single();
  check(error, 'Create project');
  await requestRevalidate();
  if (!data) throw new Error('Create project: no id returned.');
  return data.id;
}

export async function updateProject(id: string, row: ProjectRow): Promise<void> {
  const { data, error } = await getBrowserSupabase().from('projects').update(projectPayload(row)).eq('id', id).select('id');
  check(error, 'Save project');
  expectRows(data, 'Save project');
  await requestRevalidate();
}

export async function setProjectFlag(id: string, flag: 'published' | 'featured', value: boolean): Promise<void> {
  const { data, error } = await getBrowserSupabase()
    .from('projects')
    .update(flag === 'published' ? { published: value } : { featured: value })
    .eq('id', id)
    .select('id');
  check(error, `Update ${flag}`);
  expectRows(data, `Update ${flag}`);
  await requestRevalidate();
}

export async function deleteRow(table: SortableTable, id: string): Promise<void> {
  const { data, error } = await getBrowserSupabase().from(table).delete().eq('id', id).select('id');
  check(error, 'Delete');
  expectRows(data, 'Delete');
  await requestRevalidate();
}

/** Persiste el orden visual como sort_order 1..n */
export async function saveOrder(table: SortableTable, ids: readonly string[]): Promise<void> {
  const supabase = getBrowserSupabase();
  const results = await Promise.all(
    ids.map((id, index) => supabase.from(table).update({ sort_order: index + 1 }).eq('id', id).select('id')),
  );
  check(results.find((result) => result.error)?.error ?? null, 'Reorder');
  results.forEach((result) => expectRows(result.data, 'Reorder'));
  await requestRevalidate();
}

export async function createExperience(row: ExperienceRow): Promise<string> {
  const { data, error } = await getBrowserSupabase().from('experiences').insert(row).select('id').single();
  check(error, 'Create experience');
  await requestRevalidate();
  if (!data) throw new Error('Create experience: no id returned.');
  return data.id;
}

export async function updateExperience(id: string, row: ExperienceRow): Promise<void> {
  const { data, error } = await getBrowserSupabase().from('experiences').update(row).eq('id', id).select('id');
  check(error, 'Save experience');
  expectRows(data, 'Save experience');
  await requestRevalidate();
}

export async function saveSiteSettings(row: SiteSettingsRow): Promise<void> {
  const { error } = await getBrowserSupabase()
    .from('site_settings')
    .upsert({
      id: 1,
      ...row,
      spoken_languages: asJson(row.spoken_languages),
      portrait: row.portrait ? asJson(row.portrait) : null,
      resume: row.resume ? asJson(row.resume) : null,
      social: asJson(row.social),
      nav: asJson(row.nav),
      seo: asJson(row.seo),
    });
  check(error, 'Save site settings');
  await requestRevalidate();
}

export async function saveHomeContent(row: HomeContentRow): Promise<void> {
  const { error } = await getBrowserSupabase()
    .from('home_content')
    .upsert({
      id: 1,
      stats: asJson(row.stats),
      about: asJson(row.about),
      code_stack: asJson(row.code_stack),
      work: asJson(row.work),
      experience_section: asJson(row.experience_section),
      stack_section: asJson(row.stack_section),
      stack_rows: asJson(row.stack_rows),
      capabilities: asJson(row.capabilities),
      contact: asJson(row.contact),
      contact_ctas: asJson(row.contact_ctas),
    });
  check(error, 'Save home content');
  await requestRevalidate();
}
