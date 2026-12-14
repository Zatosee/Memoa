# ADR 0001 — Preact, Vite et TypeScript pour l'interface

**Statut :** acceptée

## Le problème

Memoa a une dizaine d'écrans. Il fallait un site rapide à charger et simple à maintenir seul, avec un outil que je connais déjà (le modèle de React).

## La décision

L'interface est écrite en **Preact** (comme React, mais environ 4 Ko), construite avec **Vite**, en **TypeScript**. Le style est fait avec **Tailwind CSS**.

## Pourquoi pas autre chose ?

- **React** : même façon de coder, mais beaucoup plus lourd.
- **Next.js** : trop complet pour une application derrière une connexion.
- **JavaScript sans types** : moins sûr ; les types (`src/metier/types.ts`) sont partagés avec l'API.

## Conséquences

- Le site est léger et se recharge instantanément pendant le développement.
- Certaines bibliothèques React passent par `preact/compat`.
