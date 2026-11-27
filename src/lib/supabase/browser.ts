import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './config';
import type { Database } from './database.types';

let client: SupabaseClient<Database> | null = null;

/**
 * Cliente del navegador para las islas de /admin. Lee la sesión desde las
 * mismas cookies que escribe el servidor al iniciar sesión. En el navegador
 * sí es correcto reutilizar una única instancia.
 */
export function getBrowserSupabase(): SupabaseClient<Database> {
  if (client) return client;
  const config = getSupabaseConfig();
  if (!config) throw new Error('Supabase no está configurado (PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_PUBLISHABLE_KEY).');
  client = createBrowserClient<Database>(config.url, config.key);
  return client;
}
