# ADR 0004 — Un mode en ligne et un mode démo

**Statut :** acceptée

## Le problème

Il fallait pouvoir essayer Memoa sans créer de projet Supabase, et que les pages ne sachent pas d'où viennent les données.

## La décision

Un **contrat** (`src/lib/api.ts`) décrit toutes les opérations. Deux versions le respectent : `supabaseApi.ts` (en ligne, via l'API) et `demoApi.ts` (données dans le navigateur). Le choix se fait au démarrage.

## Pourquoi pas autre chose ?

- **Des fausses données dans les pages** : mélange l'affichage et les données.
- **Seulement le mode en ligne** : impossible d'essayer sans compte.

## Conséquences

- Les pages sont indépendantes du stockage.
- Chaque nouvelle opération doit être écrite deux fois.
- En mode démo, un lien de partage ne marche que dans le même navigateur.
