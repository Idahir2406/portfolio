import type { ContentProvider, Portfolio } from './types';
import { localProvider } from './providers/local';
import { createStrapiProvider } from './providers/strapi';

export type * from './types';

function resolveProvider(): ContentProvider {
  const provider = import.meta.env.CMS_PROVIDER ?? 'local';

  if (provider === 'strapi') {
    const url = import.meta.env.STRAPI_URL;
    if (!url) {
      console.warn('[cms] CMS_PROVIDER=strapi pero falta STRAPI_URL. Usando contenido local.');
      return localProvider;
    }
    return createStrapiProvider({ url, token: import.meta.env.STRAPI_TOKEN });
  }

  return localProvider;
}

let cache: Promise<Portfolio> | null = null;

/**
 * Punto único de acceso al contenido. Los componentes nunca saben
 * de dónde vienen los datos. Si Strapi falla, se usa el contenido local.
 */
export function getPortfolio(): Promise<Portfolio> {
  if (cache) return cache;

  const provider = resolveProvider();
  cache = provider.getPortfolio().catch((error: unknown) => {
    if (provider === localProvider) throw error;
    console.error(`[cms] Error en "${provider.name}", usando contenido local.`, error);
    return localProvider.getPortfolio();
  });

  return cache;
}
