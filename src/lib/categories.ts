import type { Categorie } from './types';

// Classes Tailwind écrites en entier pour que Tailwind les détecte.
export const CATEGORIES: Record<
  Categorie,
  { label: string; badge: string; block: string; dot: string; bar: string; hex: string }
> = {
  developpement: {
    label: 'Développement',
    badge: 'bg-dev-soft text-dev',
    block: 'bg-dev-soft border-dev/45 text-dev',
    dot: 'bg-dev',
    bar: 'bg-dev',
    hex: '#2F5BFF',
  },
  reunion: {
    label: 'Réunion',
    badge: 'bg-reu-soft text-reu',
    block: 'bg-reu-soft border-reu/45 text-reu',
    dot: 'bg-reu',
    bar: 'bg-reu',
    hex: '#D97706',
  },
  support: {
    label: 'Support',
    badge: 'bg-sup-soft text-sup',
    block: 'bg-sup-soft border-sup/45 text-sup',
    dot: 'bg-sup',
    bar: 'bg-sup',
    hex: '#15803D',
  },
  documentation: {
    label: 'Documentation',
    badge: 'bg-doc-soft text-doc',
    block: 'bg-doc-soft border-doc/45 text-doc',
    dot: 'bg-doc',
    bar: 'bg-doc',
    hex: '#7C3AED',
  },
  formation: {
    label: 'Formation',
    badge: 'bg-for-soft text-for',
    block: 'bg-for-soft border-for/45 text-for',
    dot: 'bg-for',
    bar: 'bg-for',
    hex: '#DB2777',
  },
};

export const CATEGORIE_LIST = Object.keys(CATEGORIES) as Categorie[];

export const OUTILS_SUGGERES = ['VS Code', 'Figma', 'GitHub', 'Jira', 'Notion', 'Teams', 'Postman'];
