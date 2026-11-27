import type { AstroCookies, AstroCookieSetOptions } from 'astro';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServerClient, parseCookieHeader, type CookieOptions } from '@supabase/ssr';
import type { Database } from './database.types';
import type { SupabaseConfig } from './config';

export type TypedSupabaseClient = SupabaseClient<Database>;

interface CookieContext {
  request: Request;
  cookies: AstroCookies;
}

/** Traduce las opciones de `cookie` (usadas por @supabase/ssr) a las de AstroCookies */
function toAstroCookieOptions(options: CookieOptions): AstroCookieSetOptions {
  const { domain, expires, httpOnly, maxAge, path, sameSite, secure } = options;
  return { domain, expires, httpOnly, maxAge, path, sameSite, secure };
}

/**
 * Cliente con sesión basada en cookies. Crear UNO por request: nunca
 * compartirlo entre requests (filtraría la sesión de un usuario a otro).
 */
export function createSupabaseServerClient(
  config: SupabaseConfig,
  { request, cookies }: CookieContext,
): TypedSupabaseClient {
  return createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('Cookie') ?? '').map(({ name, value }) => ({
          name,
          value: value ?? '',
        }));
      },
      setAll(cookiesToSet) {
        // Las respuestas autenticadas se marcan `private, no-store` en el middleware,
        // así que no hace falta propagar los headers anti-caché que sugiere la librería.
        for (const { name, value, options } of cookiesToSet) {
          cookies.set(name, value, toAstroCookieOptions(options));
        }
      },
    },
  });
}

/**
 * Cliente anónimo sin cookies para lecturas públicas (contenido publicado).
 * No toca la sesión, así que la respuesta es cacheable en el CDN.
 */
export function createSupabaseAnonClient(config: SupabaseConfig): TypedSupabaseClient {
  return createClient<Database>(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
