import type { Categorie } from '../metier/types';
import { CATEGORIE_LIST, LIBELLES_CATEGORIE, OUTILS_SUGGERES } from '../metier/categories';

// Affichage des catégories : couleurs et classes Tailwind.
// Les catégories elles-mêmes (liste et libellés) sont dans la couche métier.
// Classes écrites en entier pour que Tailwind les détecte.

const STYLES: Record<Categorie, { badge: string; block: string; dot: string; bar: string; hex: string }> = {
  developpement: { badge: 'bg-dev-soft text-dev', block: 'bg-dev-soft border-dev/45 text-dev', dot: 'bg-dev', bar: 'bg-dev', hex: '#2F5BFF' },
  reunion: { badge: 'bg-reu-soft text-reu', block: 'bg-reu-soft border-reu/45 text-reu', dot: 'bg-reu', bar: 'bg-reu', hex: '#D97706' },
  support: { badge: 'bg-sup-soft text-sup', block: 'bg-sup-soft border-sup/45 text-sup', dot: 'bg-sup', bar: 'bg-sup', hex: '#15803D' },
  documentation: { badge: 'bg-doc-soft text-doc', block: 'bg-doc-soft border-doc/45 text-doc', dot: 'bg-doc', bar: 'bg-doc', hex: '#7C3AED' },
  formation: { badge: 'bg-for-soft text-for', block: 'bg-for-soft border-for/45 text-for', dot: 'bg-for', bar: 'bg-for', hex: '#DB2777' },
};

export const CATEGORIES = Object.fromEntries(
  CATEGORIE_LIST.map((c) => [c, { label: LIBELLES_CATEGORIE[c], ...STYLES[c] }]),
) as Record<Categorie, { label: string } & (typeof STYLES)[Categorie]>;

export { CATEGORIE_LIST, OUTILS_SUGGERES };
