import type { Capability, SectionCopy, StackRow } from '@lib/cms/types';

export const stackSection: SectionCopy = {
  index: '04',
  eyebrow: 'Stack',
  title: 'Tools of the *trade*',
};

export const stackRows: StackRow[] = [
  {
    variant: 'sans',
    items: ['Next.js', 'React', 'TypeScript', 'React Native', 'Expo', 'Vite', 'Firebase Cloud Messaging', 'Google Play'],
  },
  {
    variant: 'serif',
    reverse: true,
    items: ['NestJS', 'PostgreSQL', 'PostGIS', 'TypeORM', 'Redis', 'OpenSearch', 'REST APIs', 'Docker', 'Linux VPS', 'Google Gemini'],
  },
];

export const capabilities: Capability[] = [
  { index: 'A.', title: 'Architecture', description: 'Modular NestJS services, relational modelling in PostgreSQL, role-based access and entitlements.' },
  { index: 'B.', title: 'Search & SEO', description: 'OpenSearch indexes, geo queries with PostGIS, server-rendered pages built to rank at scale.' },
  { index: 'C.', title: 'Mobile', description: 'React Native and Expo apps with native auth, push notifications and store deployment.' },
  { index: 'D.', title: 'Infrastructure', description: 'Docker, Redis caching and production Linux VPS environments — from deploy to troubleshooting.' },
];
