import type { AboutContent, CodeStack } from '@lib/cms/types';

export const about: AboutContent = {
  index: '01',
  eyebrow: 'About',
  title: 'I care about the parts *nobody sees* — and the ones everybody does.',
  paragraphs: [
    'I build complete products: marketplaces, real-estate portals, enterprise management tools and mobile apps. I work directly with business requirements and distributed teams, and I take features from the database schema to the last pixel.',
    'My focus is scalable architecture, performance and maintainability — search infrastructure, SEO at scale, role-based access and the kind of backend that keeps working when the catalog hits millions of rows.',
  ],
  codeFileName: 'engineer.ts',
  codeComment: 'ships features end to end — schema to screen',
};

export const codeStack: CodeStack[] = [
  { key: 'web', items: ['Next.js', 'React', 'TypeScript'] },
  { key: 'api', items: ['NestJS', 'PostgreSQL', 'Redis'] },
  { key: 'search', items: ['OpenSearch', 'PostGIS'] },
  { key: 'mobile', items: ['React Native', 'Expo'] },
];
