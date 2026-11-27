import { defineMiddleware } from 'astro:middleware';
import { getSupabaseConfig } from '@lib/supabase/config';
import { createSupabaseServerClient } from '@lib/supabase/server';
import { checkIsAdmin } from '@lib/auth/admin';
import { LOGIN_PATH, loginRedirect } from '@lib/auth/routes';

const isAdminArea = (pathname: string) => pathname === '/admin' || pathname.startsWith('/admin/');
const isApi = (pathname: string) => pathname.startsWith('/api/');

/**
 * - Rutas públicas: no se crea sesión ni se tocan cookies (la respuesta es cacheable).
 * - /admin y /api: cliente Supabase con cookies por request + usuario verificado
 *   con `getUser()` (valida el JWT contra Auth, a diferencia de `getSession()`).
 * - /admin/** (salvo /admin/login) exige usuario Y fila en `admins`.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  context.locals.supabase = null;
  context.locals.user = null;
  context.locals.isAdmin = false;

  if (!isAdminArea(pathname) && !isApi(pathname)) return next();

  const config = getSupabaseConfig();
  if (!config) {
    return new Response('Supabase no está configurado: define PUBLIC_SUPABASE_URL y PUBLIC_SUPABASE_PUBLISHABLE_KEY.', {
      status: 503,
    });
  }

  const supabase = createSupabaseServerClient(config, context);
  context.locals.supabase = supabase;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  context.locals.user = user;
  context.locals.isAdmin = user ? await checkIsAdmin(supabase, user.id) : false;

  if (isAdminArea(pathname)) {
    const isLogin = pathname === LOGIN_PATH || pathname === `${LOGIN_PATH}/`;

    if (isLogin) {
      if (context.locals.isAdmin) return context.redirect('/admin');
    } else if (!user) {
      return context.redirect(loginRedirect());
    } else if (!context.locals.isAdmin) {
      // Usuario válido pero sin permisos: se cierra su sesión.
      await supabase.auth.signOut();
      return context.redirect(loginRedirect('not-admin'));
    }
  }

  const response = await next();
  // Nada autenticado debe terminar en un CDN o caché compartida.
  try {
    response.headers.set('Cache-Control', 'private, no-store');
  } catch {
    // Algunas respuestas (p. ej. Response.redirect) tienen headers inmutables.
  }
  return response;
});
