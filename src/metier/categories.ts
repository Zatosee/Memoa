import type { Categorie } from './types.js';

// Les cinq catégories d'activité de Memoa et leur libellé.
// Les couleurs d'affichage sont dans src/lib/categories.ts (interface).

export const CATEGORIE_LIST: readonly Categorie[] = ['developpement', 'reunion', 'support', 'documentation', 'formation'];

export const LIBELLES_CATEGORIE: Record<Categorie, string> = {
  developpement: 'Développement',
  reunion: 'Réunion',
  support: 'Support',
  documentation: 'Documentation',
  formation: 'Formation',
};

/** Outils proposés dans la fenêtre de saisie, en plus de ceux déjà utilisés. */
export const OUTILS_SUGGERES = ['VS Code', 'Figma', 'GitHub', 'Jira', 'Notion', 'Teams', 'Postman'];
