import type { ContactContent } from '@lib/cms/types';

export const contact: ContactContent = {
  index: '05',
  eyebrow: 'Contact',
  title: "Let's build *something that scales.*",
  ctas: [
    { label: 'idairreyes@gmail.com', href: 'mailto:idairreyes@gmail.com' },
    { label: 'LinkedIn', href: '#', external: true }, // TODO
    { label: 'GitHub', href: '#', external: true }, // TODO
  ],
};
