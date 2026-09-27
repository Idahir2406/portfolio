# Irving Pincay — Portfolio

Portafolio personal construido con **Astro**, 100 % componentizado, con design tokens reutilizables y una capa de contenido lista para **Strapi**.

## Scripts

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check + build estático en /dist
npm run preview
```

## Estructura

```
src/
├── styles/
│   ├── tokens.css        # Variables: colores (primitivos + semánticos), tipografía, espaciado, radios, motion
│   ├── motion.css        # Keyframes, animaciones de entrada y scroll reveal
│   └── global.css        # Reset y estilos base
├── lib/
│   ├── cms/
│   │   ├── types.ts      # Modelo de dominio (contrato único)
│   │   ├── index.ts      # getPortfolio() → elige proveedor por CMS_PROVIDER
│   │   └── providers/
│   │       ├── local.ts  # Lee src/data
│   │       └── strapi.ts # Lee la API REST de Strapi y mapea al modelo
│   └── utils/            # parseEmphasis, cx
├── data/                 # Contenido local tipado (fuente por defecto)
├── layouts/BaseLayout.astro
├── components/
│   ├── layout/           # Header, Footer
│   ├── ui/               # Container, Button, Heading, Eyebrow, Tag, Icon, Skeleton…
│   ├── widgets/          # Portrait, CodeWindow, Marquee, WindowDots
│   ├── cards/            # ProjectFeatured, ProjectCard, ExperienceRow, StatItem…
│   ├── mocks/            # Visuales ilustrativos de proyectos + ProjectVisual
│   └── sections/         # Hero, Stats, About, Work, Experience, Stack, Contact
├── scripts/reveal.ts     # IntersectionObserver para [data-reveal]
└── pages/index.astro     # Solo compone secciones con datos de getPortfolio()
cms/strapi/               # Content-types y componentes para Strapi v5
```

## Tokens de diseño

Los componentes solo usan **tokens semánticos** (`--color-text-muted`, `--color-accent`, `--space-8`…), nunca valores sueltos.
Para cambiar el acento en todo el sitio: `<BaseLayout accent="amber">` (`lime` | `amber` | `blue` | `mono`) o edita `--color-accent` en `tokens.css`.

## Contenido

- Edita `src/data/*.ts` (tipado con `src/lib/cms/types.ts`).
- En títulos, `*texto*` se renderiza en cursiva atenuada.
- **Foto**: coloca `public/images/portrait.jpg` y actívala en `src/data/site.ts`.
- **CV**: coloca `public/irving-pincay-resume.pdf`.
- **Capturas**: añade `image: { url, alt, width, height }` a un proyecto; si es `null` se muestra el mockup.
- Pendiente: URLs de LinkedIn y GitHub en `site.ts` y `contact.ts`.

## Strapi

Ver [`cms/strapi/README.md`](cms/strapi/README.md). Resumen:

```bash
CMS_PROVIDER=strapi
STRAPI_URL=https://tu-strapi.com
STRAPI_TOKEN=xxxx
```

Si Strapi falla, el build usa el contenido local automáticamente. Añadir otro CMS = crear un nuevo `ContentProvider` en `src/lib/cms/providers`.

## Accesibilidad y rendimiento

- HTML semántico, skip link, `aria-*` en menú móvil, foco visible.
- `prefers-reduced-motion` desactiva todas las animaciones.
- Sin JS, el contenido es visible (el reveal solo se activa con `html.js`).
- Fuentes self-hosted con `@fontsource` (sin peticiones a Google).
- Salida 100 % estática.
