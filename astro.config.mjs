// @ts-check
import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://irvingpincay.dev', // TODO: cambia por tu dominio final
  output: 'static',
  image: {
    // Permite optimizar imágenes servidas por Strapi (añade tu dominio de media)
    remotePatterns: [{ protocol: 'https' }],
  },
});
