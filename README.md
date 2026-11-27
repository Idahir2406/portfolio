# Irving Pincay — Portfolio

Portafolio personal construido con **Astro** (SSR en Vercel), 100 % componentizado, con design tokens reutilizables. El contenido vive en **Supabase** (Postgres + Storage) y se edita desde un panel propio en `/admin`.

## Scripts

```bash
npm install
npm run dev       # http://localhost:4321  (admin: /admin)
npm run build     # astro check + build para Vercel
npm run preview
```

> Hay dos lockfiles (`package-lock.json` y `pnpm-lock.yaml`). El proyecto usa **npm**; conviene borrar `pnpm-lock.yaml` para que Vercel no elija pnpm.

## Estructura

```
src/
├── middleware.ts         # Sesión Supabase por request + protección de /admin
├── styles/
│   ├── tokens.css        # Variables: colores, tipografía, espaciado, radios, motion
│   ├── motion.css / global.css
│   └── admin/admin.css   # Estilos del panel (mismos tokens, clases adm-*)
├── lib/
│   ├── cms/
│   │   ├── types.ts      # Modelo de dominio (contrato único para los componentes)
│   │   ├── schemas.ts    # Zod: forma de lo guardado en Supabase (lectura + escritura)
│   │   ├── index.ts      # loadPortfolio()/getPortfolio() → Supabase, fallback local
│   │   └── providers/
│   │       ├── local.ts     # Lee src/data (fallback)
│   │       └── supabase.ts  # Filas → dominio (rutas de Storage → URLs públicas)
│   ├── supabase/         # config (astro:env), clientes server/browser, storage, tipos BD
│   ├── auth/             # checkIsAdmin, rutas/errores de login
│   └── admin/            # repositorio de escrituras, subidas, slugify, defaults
├── components/
│   ├── admin/            # Islas React SOLO del panel (ui/ presentacionales + contenedores)
│   └── …                 # Componentes Astro del sitio público (sin JS de React)
├── pages/
│   ├── index.astro       # Sitio público (SSR + caché CDN)
│   ├── admin/**          # Panel (noindex, prerender = false)
│   └── api/              # auth/login, auth/logout, revalidate
supabase/
├── migrations/           # DDL aplicado en el proyecto (fuente de verdad del esquema)
└── seed.sql              # Contenido inicial (igual a src/data)
```

## Supabase

### Esquema

Ver `supabase/migrations/`. Resumen:

- `site_settings` y `home_content`: singletons (`id = 1`) con columnas jsonb.
- `projects` y `experiences`: filas ordenadas por `sort_order`, con `published`.
- `admins(user_id)`: quién es admin. `private.is_admin()` (security definer) lo comprueba en RLS.
- RLS: `anon` solo lee lo publicado; solo admins escriben. Bucket público `media` (10 MB, imágenes + PDF): lectura pública por URL, escritura solo admins.
- Los campos de media guardan la **ruta** del objeto (`projects/<slug>/<uuid>.webp`), no la URL. La URL pública se construye con `storage.from('media').getPublicUrl(path)`. El `href` del CV puede ser URL absoluta o ruta de Storage.

Para un proyecto nuevo: `supabase db push` (o pega las migraciones en el SQL editor) y luego `supabase/seed.sql`.

### Variables de entorno

```bash
cp .env.example .env
```

| Variable | Dónde | Notas |
| --- | --- | --- |
| `PUBLIC_SUPABASE_URL` | Dashboard → Project Settings → API | `https://<ref>.supabase.co` |
| `PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Dashboard → API Keys | `sb_publishable_…` (o la anon key legacy) |

Son **públicas** a propósito: la seguridad la impone RLS, no el secreto de la key. Se validan con `env.schema` (`astro:env`) en `astro.config.mjs`. Si faltan, el sitio usa el contenido local de `src/data` y `/admin` responde 503.

**Nunca** pongas la `service_role`/secret key en este proyecto.

### Crear el usuario admin (una sola vez)

1. Dashboard → **Authentication → Sign In / Providers → Email**: deja Email activo y **desactiva "Allow new users to sign up"** (no hay pantalla de registro, pero la API de signup existe si no se desactiva).
2. Dashboard → **Authentication → Users → Add user → Create new user**: email + contraseña, marca *Auto Confirm User*.
3. SQL editor:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'tu-email@dominio.com';
   ```

4. Entra en `/admin/login`. Un usuario autenticado sin fila en `admins` es expulsado (se cierra su sesión).

## Panel de administración

- `/admin` dashboard, `/admin/projects` (reordenar con drag & drop o ↑/↓, publicar, destacar, borrar), `/admin/projects/new|<id>`, `/admin/experiences`, `/admin/home`, `/admin/settings`.
- Login en servidor (`POST /api/auth/login`, formulario sin JS) con `@supabase/ssr`: la sesión queda en cookies. El middleware verifica con `auth.getUser()` y exige fila en `admins`.
- Las escrituras y subidas se hacen desde las islas React con el cliente de navegador (`createBrowserClient`, mismas cookies). RLS es la autorización real; las subidas van directo a Storage (sin pasar por la función de Vercel ni su límite de body).
- Validación con Zod (`src/lib/cms/schemas.ts`), compartida con el proveedor de lectura.
- Imágenes: dimensiones leídas en el cliente, alt obligatorio. Al reemplazar/quitar, el objeto viejo se borra **después** de guardar con éxito.
- React solo se carga en `/admin`; el sitio público no envía JS de React.

## Caché y despliegue (Vercel)

- `output: 'server'` + `@astrojs/vercel`. `/` se renderiza en cada request y se cachea en el CDN con el route cache de Astro (`cacheVercel()`):
  `Astro.cache.set({ maxAge: 60, swr: 600, tags: ['portfolio'] })` → `Vercel-CDN-Cache-Control: public, max-age=60, stale-while-revalidate=600` + `Vercel-Cache-Tag`.
- Al guardar en el admin se llama `POST /api/revalidate` (solo admins), que invalida el tag `portfolio` (invalidación *soft*: se sirve stale mientras se regenera). Sin eso, los cambios igualmente aparecen en ≤ 60 s.
- Si Supabase falla, se sirve el contenido local **sin cachear** para recuperarse en cuanto vuelva.
- `/admin` y `/api` responden `Cache-Control: private, no-store`.
- En `astro dev` la caché está desactivada (todo es fresco).

Pasos:

1. Importa el repo en Vercel (framework: Astro, install `npm install`).
2. Project Settings → Environment Variables: `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Production + Preview).
3. Despliega. Las imágenes de Storage se optimizan con Vercel Image Optimization; `image.remotePatterns` solo permite el host de tu proyecto Supabase.

## Tokens de diseño

Los componentes solo usan **tokens semánticos** (`--color-text-muted`, `--color-accent`, `--space-8`…), nunca valores sueltos.
Para cambiar el acento en todo el sitio: `<BaseLayout accent="amber">` (`lime` | `amber` | `blue` | `mono`) o edita `--color-accent` en `tokens.css`.

## Contenido

- Se edita en `/admin`. `src/data/*.ts` queda como fallback local (y como fuente de `seed.sql`).
- En títulos, `*texto*` se renderiza en cursiva atenuada.
- Si un proyecto no tiene imagen se muestra el mockup indicado en `visual`.
- Pendiente: URLs de LinkedIn y GitHub (Site settings y Contact CTAs).

## Accesibilidad y rendimiento

- HTML semántico, skip link, `aria-*` en menú móvil, foco visible.
- `prefers-reduced-motion` desactiva todas las animaciones.
- Sin JS, el contenido es visible (el reveal solo se activa con `html.js`).
- Fuentes self-hosted con `@fontsource` (sin peticiones a Google).
