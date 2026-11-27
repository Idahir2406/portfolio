import type { ContentProvider, Portfolio } from './types';
import { localProvider } from './providers/local';
import { createSupabaseProvider } from './providers/supabase';
import { getSupabaseConfig } from '@lib/supabase/config';

export type * from './types';

export interface PortfolioResult {
  portfolio: Portfolio;
  /** Proveedor que realmente sirvió el contenido */
  source: string;
  /** true si hubo que caer al contenido local por un error o falta de config */
  fallback: boolean;
}

function resolveProvider(): ContentProvider {
  const config = getSupabaseConfig();
  if (!config) {
    console.warn('[cms] Faltan PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_PUBLISHABLE_KEY. Usando contenido local.');
    return localProvider;
  }
  return createSupabaseProvider(config);
}

/**
 * Punto único de acceso al contenido. Los componentes nunca saben
 * de dónde vienen los datos. Si Supabase falla, se usa el contenido local.
 *
 * Sin caché a nivel de módulo: en SSR el módulo vive entre requests y una
 * promesa memoizada serviría contenido viejo para siempre. Llamar una vez
 * por request; el cacheo real lo hace el CDN (Astro.cache en la página).
 */
export async function loadPortfolio(): Promise<PortfolioResult> {
  const provider = resolveProvider();
  try {
    const portfolio = await provider.getPortfolio();
    return { portfolio, source: provider.name, fallback: provider === localProvider };
  } catch (error: unknown) {
    if (provider === localProvider) throw error;
    console.error(`[cms] Error en "${provider.name}", usando contenido local.`, error);
    return { portfolio: await localProvider.getPortfolio(), source: localProvider.name, fallback: true };
  }
}

export async function getPortfolio(): Promise<Portfolio> {
  return (await loadPortfolio()).portfolio;
}
