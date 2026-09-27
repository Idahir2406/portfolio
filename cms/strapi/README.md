# Strapi — modelo de contenido

Esquemas listos para copiar en un proyecto **Strapi v5** (`npx create-strapi@latest`).

```
cms/strapi/src/
├── api/
│   ├── global/      → Single type: datos personales, nav, redes, SEO, foto, CV
│   ├── home/        → Single type: textos de secciones, stats, stack, contacto
│   ├── project/     → Collection type: proyectos
│   └── experience/  → Collection type: experiencia
└── components/
    ├── shared/      → link, stat, seo, section-copy
    └── portfolio/   → language, about, code-stack, stack-row, capability
```

## Pasos

1. Copia `cms/strapi/src/api` y `cms/strapi/src/components` dentro de `src/` de tu proyecto Strapi.
2. Arranca Strapi (`npm run develop`) y crea el contenido en el panel (puedes copiarlo de `src/data/*.ts`).
3. **Settings → API Tokens**: crea un token *Read-only*.
4. En el portafolio, crea `.env`:
   ```
   CMS_PROVIDER=strapi
   STRAPI_URL=https://tu-strapi.com
   STRAPI_TOKEN=xxxxx
   ```
5. `npm run build`. Si Strapi no responde, el sitio usa el contenido local automáticamente.

## Notas

- Los campos `json` (`focus`, `highlights`, `tags`, `paragraphs`, `items`) son arrays de strings: `["Next.js", "React"]`.
- En títulos, el texto entre `*asteriscos*` se muestra en cursiva: `Products I've *built*`.
- `visual` elige el mockup ilustrativo cuando el proyecto no tiene `image`.
- Sitio estático: para reflejar cambios de Strapi, configura un webhook de Strapi que dispare un nuevo deploy (Vercel / Netlify / Cloudflare Pages).
