import type { Experience, SectionCopy } from '@lib/cms/types';

export const experienceSection: SectionCopy = {
  index: '03',
  eyebrow: 'Experience',
  title: "Where I've *worked*",
};

export const experience: Experience[] = [
  { company: 'WIAUTO', role: 'Full-Stack Software Engineer', period: '2026 — Present', location: 'Spain', order: 1 },
  { company: 'Viajes 4 Patas', role: 'Application Support & Full-Stack Developer', period: '2026 — Present', location: 'Remote', order: 2 },
  { company: 'Enterprise Attendance Platform', role: 'Full-Stack Software Engineer', period: 'Oct 2025 — Jan 2026', location: 'Puerto Rico', order: 3 },
  { company: 'Environmental Projects Platform', role: 'Full-Stack Software Engineer', period: 'Aug 2025 — Oct 2025', location: 'Puerto Rico', order: 4 },
  { company: 'IPROPERTYX', role: 'Full-Stack Software Engineer', period: 'Jan 2025 — Nov 2025', location: 'Spain', order: 5 },
  { company: 'Fundación ANEUPI', role: 'Front-End Developer / Back-End Assistant', period: 'May 2024 — Nov 2024', location: 'Cuenca, Ecuador', order: 6 },
];
