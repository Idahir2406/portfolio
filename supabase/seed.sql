-- Seed: initial portfolio content (mirrors src/data/*.ts, the local fallback provider).
-- Idempotent for the singletons (on conflict do nothing); projects use slug as the conflict key.

insert into public.site_settings (
  id, first_name, last_name, monogram, role, tagline, availability, location, timezone, email,
  focus, spoken_languages, portrait, resume, social, nav, seo
) values (
  1, 'Irving', 'Pincay', 'IP', 'Full-Stack Software Engineer',
  'Full-stack software engineer with a focus on backend architecture — building marketplaces, real-estate and enterprise platforms end to end.',
  'Available for new roles — 2026', 'Jipijapa, Ecuador', 'UTC−5', 'idairreyes@gmail.com',
  array['backend architecture', 'search', 'SEO at scale'],
  $j$[{"code":"es","level":"native","label":"Spanish"},{"code":"en","level":"B1","label":"English"}]$j$::jsonb,
  null,
  $j${"label":"Résumé","href":"/irving-pincay-resume.pdf"}$j$::jsonb,
  $j$[{"label":"LinkedIn","href":"#","external":true},{"label":"GitHub","href":"#","external":true}]$j$::jsonb,
  $j$[{"label":"About","href":"#about"},{"label":"Work","href":"#work"},{"label":"Experience","href":"#experience"},{"label":"Stack","href":"#stack"},{"label":"Contact","href":"#contact"}]$j$::jsonb,
  $j${"title":"Irving Pincay — Full-Stack Software Engineer","description":"Portfolio of Irving Pincay, full-stack software engineer focused on backend architecture, search and SEO at scale."}$j$::jsonb
) on conflict (id) do nothing;

insert into public.home_content (
  id, stats, about, code_stack, work, experience_section, stack_section, stack_rows, capabilities, contact, contact_ctas
) values (
  1,
  $j$[
    {"value":"3M+","label":"properties in a searchable catalog"},
    {"value":"~500K","label":"indexed pages in an SEO architecture"},
    {"value":"25K","label":"monthly clicks from Google search"},
    {"value":"Web · API · App","label":"shipped across web, backend and mobile"}
  ]$j$::jsonb,
  $j${
    "index":"01","eyebrow":"About",
    "title":"I care about the parts *nobody sees* — and the ones everybody does.",
    "paragraphs":[
      "I build complete products: marketplaces, real-estate portals, enterprise management tools and mobile apps. I work directly with business requirements and distributed teams, and I take features from the database schema to the last pixel.",
      "My focus is scalable architecture, performance and maintainability — search infrastructure, SEO at scale, role-based access and the kind of backend that keeps working when the catalog hits millions of rows."
    ],
    "codeFileName":"engineer.ts",
    "codeComment":"ships features end to end — schema to screen"
  }$j$::jsonb,
  $j$[
    {"key":"web","items":["Next.js","React","TypeScript"]},
    {"key":"api","items":["NestJS","PostgreSQL","Redis"]},
    {"key":"search","items":["OpenSearch","PostGIS"]},
    {"key":"mobile","items":["React Native","Expo"]}
  ]$j$::jsonb,
  $j${"index":"02","eyebrow":"Selected work","title":"Products I've *built*","lead":"Five platforms in production, from automotive and real estate to travel and enterprise operations."}$j$::jsonb,
  $j${"index":"03","eyebrow":"Experience","title":"Where I've *worked*"}$j$::jsonb,
  $j${"index":"04","eyebrow":"Stack","title":"Tools of the *trade*"}$j$::jsonb,
  $j$[
    {"variant":"sans","items":["Next.js","React","TypeScript","React Native","Expo","Vite","Firebase Cloud Messaging","Google Play"]},
    {"variant":"serif","reverse":true,"items":["NestJS","PostgreSQL","PostGIS","TypeORM","Redis","OpenSearch","REST APIs","Docker","Linux VPS","Google Gemini"]}
  ]$j$::jsonb,
  $j$[
    {"index":"A.","title":"Architecture","description":"Modular NestJS services, relational modelling in PostgreSQL, role-based access and entitlements."},
    {"index":"B.","title":"Search & SEO","description":"OpenSearch indexes, geo queries with PostGIS, server-rendered pages built to rank at scale."},
    {"index":"C.","title":"Mobile","description":"React Native and Expo apps with native auth, push notifications and store deployment."},
    {"index":"D.","title":"Infrastructure","description":"Docker, Redis caching and production Linux VPS environments — from deploy to troubleshooting."}
  ]$j$::jsonb,
  $j${"index":"05","eyebrow":"Contact","title":"Let's build *something that scales.*"}$j$::jsonb,
  $j$[
    {"label":"idairreyes@gmail.com","href":"mailto:idairreyes@gmail.com"},
    {"label":"LinkedIn","href":"#","external":true},
    {"label":"GitHub","href":"#","external":true}
  ]$j$::jsonb
) on conflict (id) do nothing;

insert into public.projects (
  slug, title, category, period, summary, description, highlights, tags, metrics, featured, visual, image, link, sort_order, published
) values
(
  'wiauto', 'WIAUTO', 'Automotive marketplace', '2026 — Now',
  'A complete marketplace ecosystem for buyers, sellers and professional dealerships in Spain — web, backend and a native mobile app.',
  null,
  array[
    'SEO architecture for scalable inventory pages with server rendering and dynamic metadata',
    'Search with OpenSearch and geographic queries on PostGIS',
    'Role-based access, subscription entitlements and dealer dashboards',
    'React Native app with push notifications, shipped to Google Play'
  ],
  array['Next.js', 'NestJS', 'PostgreSQL / PostGIS', 'OpenSearch', 'Redis', 'React Native', 'Docker'],
  '[]'::jsonb, true, 'marketplace', null, null, 1, true
),
(
  'ipropertyx', 'IPROPERTYX', 'Real estate', '2025',
  'A large-scale real-estate marketplace for Spain, with property search, listings, APIs and scalable page generation.',
  'Search and filtering on OpenSearch, Google Gemini in data-processing workflows, and hands-on work across infrastructure, deployment and production troubleshooting.',
  '{}',
  array['Next.js', 'NestJS', 'PostgreSQL', 'OpenSearch', 'Gemini'],
  $j$[{"value":"3M+","label":"properties"},{"value":"500K","label":"indexed pages"},{"value":"25K","label":"clicks / month"}]$j$::jsonb,
  true, 'map-list', null, null, 2, true
),
(
  'viajes-4-patas', 'Viajes 4 Patas', 'Travel', '2026 — Now',
  'Production travel app. Designed a database-driven translation system that caches and reuses content, so new languages ship fast.',
  null, '{}', '{}', '[]'::jsonb, false, 'translations', null, null, 3, true
),
(
  'environmental-projects', 'Environmental Projects', 'Environmental', '2025',
  'Admin platform for Puerto Rico, built end to end: 2FA, role-based permissions and project-level access control for high project volumes.',
  null, '{}', '{}', '[]'::jsonb, false, 'access', null, null, 4, true
),
(
  'attendance-platform', 'Attendance Platform', 'Enterprise', '2025 — 26',
  'Employees, departments, schedules, attendance and absences — with backend APIs, admin interfaces and Redis caching for performance.',
  null, '{}', '{}', '[]'::jsonb, false, 'calendar', null, null, 5, true
)
on conflict (slug) do nothing;

-- Experiences have no natural key: only seed when the table is empty.
insert into public.experiences (company, role, period, location, sort_order, published)
select v.company, v.role, v.period, v.location, v.sort_order, true
from (values
  ('WIAUTO', 'Full-Stack Software Engineer', '2026 — Present', 'Spain', 1),
  ('Viajes 4 Patas', 'Application Support & Full-Stack Developer', '2026 — Present', 'Remote', 2),
  ('Enterprise Attendance Platform', 'Full-Stack Software Engineer', 'Oct 2025 — Jan 2026', 'Puerto Rico', 3),
  ('Environmental Projects Platform', 'Full-Stack Software Engineer', 'Aug 2025 — Oct 2025', 'Puerto Rico', 4),
  ('IPROPERTYX', 'Full-Stack Software Engineer', 'Jan 2025 — Nov 2025', 'Spain', 5),
  ('Fundación ANEUPI', 'Front-End Developer / Back-End Assistant', 'May 2024 — Nov 2024', 'Cuenca, Ecuador', 6)
) as v(company, role, period, location, sort_order)
where not exists (select 1 from public.experiences);
