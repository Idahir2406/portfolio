import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from 'astro:env/client';

export interface SupabaseConfig {
  url: string;
  key: string;
}

/** Bucket público donde vive todo el media del CMS */
export const MEDIA_BUCKET = 'media';

/**
 * Devuelve la config o `null` si faltan variables. Las dos son públicas
 * (la seguridad la impone RLS en Postgres, no el secreto de la key).
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_PUBLISHABLE_KEY) return null;
  return { url: PUBLIC_SUPABASE_URL, key: PUBLIC_SUPABASE_PUBLISHABLE_KEY };
}
