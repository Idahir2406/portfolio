import type { APIRoute } from 'astro';
import { z } from 'zod';
import { checkIsAdmin } from '@lib/auth/admin';
import { loginRedirect } from '@lib/auth/routes';

export const prerender = false;

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

/**
 * Login en servidor: un <form method="post"> normal (funciona sin JS).
 * signInWithPassword escribe las cookies de sesión vía setAll → Astro.cookies.
 * Astro valida el Origin en POST de formularios (security.checkOrigin) → protege contra CSRF.
 */
export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const supabase = locals.supabase;
  if (!supabase) return redirect(loginRedirect('server'), 303);

  const form = await request.formData();
  const parsed = credentialsSchema.safeParse({
    email: form.get('email'),
    password: form.get('password'),
  });
  if (!parsed.success) return redirect(loginRedirect('missing-fields'), 303);

  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    const code = error?.status && error.status >= 500 ? 'server' : 'invalid-credentials';
    return redirect(loginRedirect(code), 303);
  }

  if (!(await checkIsAdmin(supabase, data.user.id))) {
    await supabase.auth.signOut();
    return redirect(loginRedirect('not-admin'), 303);
  }

  return redirect('/admin', 303);
};
