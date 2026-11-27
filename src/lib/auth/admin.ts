import type { TypedSupabaseClient } from '@lib/supabase/server';

/**
 * Admin = tiene fila en `public.admins`. RLS solo deja leer la fila propia,
 * así que basta con buscarla con el cliente del usuario.
 */
export async function checkIsAdmin(supabase: TypedSupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle();
  if (error) {
    console.error('[auth] No se pudo comprobar el rol admin:', error.message);
    return false;
  }
  return data !== null;
}

/** En /admin el middleware garantiza el cliente; esto lo hace explícito para TS */
export function requireSupabase(locals: App.Locals): TypedSupabaseClient {
  if (!locals.supabase) throw new Error('Supabase client missing: middleware did not run for this route.');
  return locals.supabase;
}
