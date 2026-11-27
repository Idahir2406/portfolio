import type { APIRoute } from 'astro';
import { LOGIN_PATH } from '@lib/auth/routes';

export const prerender = false;

export const POST: APIRoute = async ({ locals, redirect }) => {
  await locals.supabase?.auth.signOut();
  return redirect(LOGIN_PATH, 303);
};
