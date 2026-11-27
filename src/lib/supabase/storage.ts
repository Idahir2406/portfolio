import type { SupabaseClient } from '@supabase/supabase-js';
import { MEDIA_BUCKET } from './config';
import type { Database } from './database.types';

type Client = SupabaseClient<Database>;

/** URL pública de un objeto del bucket `media` (el bucket es público: no hay firma) */
export function mediaPublicUrl(client: Client, path: string): string {
  return client.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** href "real": URL absoluta, mailto:, ruta del sitio o ancla */
const URL_LIKE = /^([a-z][a-z0-9+.-]*:|\/|#)/i;

export function isStoragePath(href: string): boolean {
  return href.length > 0 && !URL_LIKE.test(href);
}

/** Un href puede ser una URL o una ruta de Storage (p. ej. el CV subido) */
export function resolveHref(client: Client, href: string): string {
  return isStoragePath(href) ? mediaPublicUrl(client, href) : href;
}
