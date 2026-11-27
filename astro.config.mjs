// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import { cacheVercel } from '@astrojs/vercel/cache';
import react from '@astrojs/react';

// astro.config no ve import.meta.env. Se carga .env con Node (>= 20.12) para derivar el host de Storage.
// No se importa 'vite': con pnpm no es dependencia directa y no resuelve.
// En Vercel no hay .env: las variables ya vienen en process.env (loadEnvFile no sobrescribe).
try {
  process.loadEnvFile();
} catch {
  // .env opcional
}
const { PUBLIC_SUPABASE_URL } = process.env;
const supabaseHost = PUBLIC_SUPABASE_URL ? new URL(PUBLIC_SUPABASE_URL).hostname : undefined;

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://irvingpincay.dev', // TODO: cambia por tu dominio final
  // SSR: el contenido sale de Supabase en cada request (cacheado en el CDN de Vercel).
  output: 'server',
  adapter: vercel({
    // Optimización de imágenes vía Vercel Image Optimization en producción.
    imageService: true,
  }),
  // Route caching de Astro: Vercel-CDN-Cache-Control + Vercel-Cache-Tag (invalidable por tag).
  cache: {
    provider: cacheVercel(),
  },
  // React solo se usa en las islas de /admin; el sitio público no envía JS de React.
  integrations: [react()],
  vite: {
    optimizeDeps: {
      // Con pnpm, Vite no pre-empaqueta react-dom/client al hidratar las islas de /admin y sirve
      // el CJS crudo ("does not provide an export named 'createRoot'"): las islas no hidratan.
      include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    },
  },
  env: {
    schema: {
      PUBLIC_SUPABASE_URL: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_SUPABASE_PUBLISHABLE_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  image: {
    // Solo se optimizan imágenes públicas del bucket de Supabase Storage.
    remotePatterns: supabaseHost
      ? [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/**' }]
      : [],
  },
});
