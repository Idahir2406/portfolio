import type { SiteSettings } from '@lib/cms/types';

export const site: SiteSettings = {
  firstName: 'Irving',
  lastName: 'Pincay',
  monogram: 'IP',
  role: 'Full-Stack Software Engineer',
  tagline:
    'Full-stack software engineer with a focus on backend architecture — building marketplaces, real-estate and enterprise platforms end to end.',
  availability: 'Available for new roles — 2026',
  location: 'Jipijapa, Ecuador',
  timezone: 'UTC−5',
  email: 'idairreyes@gmail.com',
  focus: ['backend architecture', 'search', 'SEO at scale'],
  spokenLanguages: [
    { code: 'es', level: 'native', label: 'Spanish' },
    { code: 'en', level: 'B1', label: 'English' },
  ],
  // Coloca tu foto en /public/images/portrait.jpg y descomenta:
  // portrait: { url: '/images/portrait.jpg', alt: 'Irving Pincay', width: 1200, height: 1500 },
  portrait: null,
  // Coloca tu CV en /public/irving-pincay-resume.pdf
  resume: { label: 'Résumé', href: '/irving-pincay-resume.pdf' },
  social: [
    { label: 'LinkedIn', href: '#', external: true }, // TODO: URL de LinkedIn
    { label: 'GitHub', href: '#', external: true }, // TODO: URL de GitHub
  ],
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Work', href: '#work' },
    { label: 'Experience', href: '#experience' },
    { label: 'Stack', href: '#stack' },
    { label: 'Contact', href: '#contact' },
  ],
  seo: {
    title: 'Irving Pincay — Full-Stack Software Engineer',
    description:
      'Portfolio of Irving Pincay, full-stack software engineer focused on backend architecture, search and SEO at scale.',
  },
};
