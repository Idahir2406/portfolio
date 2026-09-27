/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly CMS_PROVIDER?: 'local' | 'strapi';
  readonly STRAPI_URL?: string;
  readonly STRAPI_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
