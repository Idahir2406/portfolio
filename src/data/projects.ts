import type { Project, SectionCopy } from '@lib/cms/types';

export const work: SectionCopy = {
  index: '02',
  eyebrow: 'Selected work',
  title: "Products I've *built*",
  lead: 'Five platforms in production, from automotive and real estate to travel and enterprise operations.',
};

export const projects: Project[] = [
  {
    slug: 'wiauto',
    title: 'WIAUTO',
    category: 'Automotive marketplace',
    period: '2026 — Now',
    summary:
      'A complete marketplace ecosystem for buyers, sellers and professional dealerships in Spain — web, backend and a native mobile app.',
    highlights: [
      'SEO architecture for scalable inventory pages with server rendering and dynamic metadata',
      'Search with OpenSearch and geographic queries on PostGIS',
      'Role-based access, subscription entitlements and dealer dashboards',
      'React Native app with push notifications, shipped to Google Play',
    ],
    tags: ['Next.js', 'NestJS', 'PostgreSQL / PostGIS', 'OpenSearch', 'Redis', 'React Native', 'Docker'],
    metrics: [],
    featured: true,
    visual: 'marketplace',
    image: null,
    link: null,
    order: 1,
  },
  {
    slug: 'ipropertyx',
    title: 'IPROPERTYX',
    category: 'Real estate',
    period: '2025',
    summary:
      'A large-scale real-estate marketplace for Spain, with property search, listings, APIs and scalable page generation.',
    description:
      'Search and filtering on OpenSearch, Google Gemini in data-processing workflows, and hands-on work across infrastructure, deployment and production troubleshooting.',
    highlights: [],
    tags: ['Next.js', 'NestJS', 'PostgreSQL', 'OpenSearch', 'Gemini'],
    metrics: [
      { value: '3M+', label: 'properties' },
      { value: '500K', label: 'indexed pages' },
      { value: '25K', label: 'clicks / month' },
    ],
    featured: true,
    visual: 'map-list',
    image: null,
    link: null,
    order: 2,
  },
  {
    slug: 'viajes-4-patas',
    title: 'Viajes 4 Patas',
    category: 'Travel',
    period: '2026 — Now',
    summary:
      'Production travel app. Designed a database-driven translation system that caches and reuses content, so new languages ship fast.',
    highlights: [],
    tags: [],
    metrics: [],
    featured: false,
    visual: 'translations',
    image: null,
    link: null,
    order: 3,
  },
  {
    slug: 'environmental-projects',
    title: 'Environmental Projects',
    category: 'Environmental',
    period: '2025',
    summary:
      'Admin platform for Puerto Rico, built end to end: 2FA, role-based permissions and project-level access control for high project volumes.',
    highlights: [],
    tags: [],
    metrics: [],
    featured: false,
    visual: 'access',
    image: null,
    link: null,
    order: 4,
  },
  {
    slug: 'attendance-platform',
    title: 'Attendance Platform',
    category: 'Enterprise',
    period: '2025 — 26',
    summary:
      'Employees, departments, schedules, attendance and absences — with backend APIs, admin interfaces and Redis caching for performance.',
    highlights: [],
    tags: [],
    metrics: [],
    featured: false,
    visual: 'calendar',
    image: null,
    link: null,
    order: 5,
  },
];
