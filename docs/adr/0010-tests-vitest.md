# ADR 0010 — Tests automatisés avec Vitest et un client Supabase simulé

**Statut :** acceptée

## Contexte

Les vérifications étaient faites à la main. Les règles métier (synthèses, dates, validation) et le comportement de l'API doivent pouvoir être revérifiés à chaque modification.

## Décision

Utiliser **Vitest** (même moteur que Vite, TypeScript sans configuration). Les tests de l'API remplacent le client Supabase par un **faux client** qui enregistre les requêtes, ce qui permet de tester le routage, l'authentification et la validation sans réseau. Commande : `npm test`.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Jest | Demande une configuration supplémentaire pour TypeScript et les modules ES. |
| Tests contre un vrai Supabase | Plus réalistes, mais lents, dépendants du réseau et d'un compte ; gardés pour la vérification manuelle. |

## Conséquences

- 20 tests exécutés en environ une seconde.
- Les tests de l'API ne prouvent pas le comportement réel de PostgreSQL et de la RLS : ceux-ci restent vérifiés manuellement (voir `docs/tests.md`).
