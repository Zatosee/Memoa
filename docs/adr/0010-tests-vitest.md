# ADR 0010 — Des tests automatisés avec Vitest

**Statut :** acceptée

## Le problème

Les vérifications étaient faites à la main. Il fallait pouvoir revérifier les règles et l'API à chaque modification.

## La décision

Les tests sont écrits avec **Vitest**. Pour l'API, Supabase est remplacé par un **faux client**, ce qui permet de tester sans réseau. Commande : `npm test`.

## Pourquoi pas autre chose ?

- **Jest** : demande plus de configuration pour TypeScript.
- **Tester contre la vraie base** : lent et dépendant du réseau ; gardé pour les vérifications à la main.

## Conséquences

- 25 tests en environ une seconde.
- La sécurité de la vraie base (RLS) reste vérifiée à la main.
