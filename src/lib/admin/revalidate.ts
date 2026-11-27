/**
 * Pide al servidor que invalide la caché CDN del sitio público.
 * Si falla no es grave: la caché expira sola (max-age 60 s + swr).
 */
export async function requestRevalidate(): Promise<void> {
  try {
    await fetch('/api/revalidate', { method: 'POST', credentials: 'same-origin' });
  } catch (error: unknown) {
    console.warn('[admin] Revalidate request failed', error);
  }
}
