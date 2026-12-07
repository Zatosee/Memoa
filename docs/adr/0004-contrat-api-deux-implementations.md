# ADR 0004 — Un contrat d'accès aux données avec deux implémentations

**Statut :** acceptée

## Contexte

L'application doit pouvoir être essayée sans créer de projet Supabase (démonstration, correction, développement hors ligne). Les pages ne doivent pas savoir d'où viennent les données.

## Décision

Définir une interface TypeScript **`Api`** (`src/lib/api.ts`) qui décrit toutes les opérations (comptes, activités, projets, synthèses, partages). Deux implémentations la respectent : `supabaseApi.ts` (en ligne, via l'API REST) et `demoApi.ts` (données dans le `localStorage`). Le choix est fait une fois au démarrage, selon la présence des variables `VITE_SUPABASE_*`.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Mode démo par des données factices dans les pages | Mélange l'affichage et les données, et le code de démonstration se retrouve partout. |
| Une seule implémentation en ligne | Impossible de tester l'application sans compte Supabase. |

## Conséquences

- Les pages sont indépendantes du stockage : c'est la frontière entre l'interface et la couche de données.
- Le mode démo permet d'essayer l'application et de vérifier les règles du contrat sans base de données.
- Chaque nouvelle opération doit être écrite deux fois.
- En mode démo, un lien de partage ne s'ouvre que dans le navigateur qui l'a créé.
