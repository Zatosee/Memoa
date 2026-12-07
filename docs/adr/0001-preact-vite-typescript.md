# ADR 0001 — Preact, Vite et TypeScript pour l'interface

**Statut :** acceptée

## Contexte

Memoa est une application monopage avec une dizaine d'écrans. Elle doit se charger vite, y compris sur une connexion moyenne, et rester simple à maintenir par une seule personne. L'auteur connaît déjà le modèle de composants de React.

## Décision

Interface écrite en **Preact** (même API que React, environ 4 Ko), construite avec **Vite**, en **TypeScript** strict. Routage avec `preact-iso`, styles avec **Tailwind CSS 4**, icônes `lucide-preact`.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| React | Écosystème plus large, mais bibliothèque bien plus lourde pour un besoin identique. |
| Next.js | Rendu serveur inutile pour une application derrière une connexion, et hébergement plus contraint. |
| Vue ou Svelte | Bons choix, mais nouvelle syntaxe à apprendre dans le temps du projet. |
| JavaScript sans types | Moins de garanties : les types partagés entre l'interface et l'API (`src/lib/types.ts`) évitent toute une classe d'erreurs. |

## Conséquences

- Pages légères et rechargement instantané en développement.
- Les types du modèle sont écrits une seule fois et partagés avec l'API.
- Certaines bibliothèques React ne sont compatibles qu'à travers `preact/compat` (déjà configuré dans `tsconfig.json`).
