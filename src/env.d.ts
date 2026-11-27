/// <reference types="astro/client" />

// Las variables de entorno se declaran con `env.schema` en astro.config.mjs
// y se importan tipadas desde `astro:env/client`.

declare namespace App {
  interface Locals {
    /**
     * Cliente Supabase del request. En /admin y /api es el cliente con sesión
     * (cookies); en el resto, `null` para no tocar cookies en páginas cacheables.
     */
    supabase: import('@lib/supabase/server').TypedSupabaseClient | null;
    /** Usuario verificado con `auth.getUser()` (solo en /admin y /api) */
    user: import('@supabase/supabase-js').User | null;
    /** true si el usuario tiene fila en `public.admins` */
    isAdmin: boolean;
  }
}
