import type { APIRoute } from 'astro';
import { PORTFOLIO_CACHE_TAG } from '@lib/cms/cache';

export const prerender = false;

/**
 * Invalida (soft: stale-while-revalidate) la caché CDN del sitio público
 * tras guardar en el admin. En dev la caché está deshabilitada → no-op.
 */
export const POST: APIRoute = async ({ locals, cache }) => {
  if (!locals.isAdmin) return Response.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  if (!cache.enabled) return Response.json({ ok: true, invalidated: false });

  try {
    await cache.invalidate({ tags: [PORTFOLIO_CACHE_TAG] });
    return Response.json({ ok: true, invalidated: true });
  } catch (error: unknown) {
    console.error('[cache] invalidate failed', error);
    return Response.json({ ok: false, error: 'Cache invalidation failed' }, { status: 500 });
  }
};
