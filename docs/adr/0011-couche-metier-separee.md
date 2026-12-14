# ADR 0011 — Une couche métier séparée dans src/metier

**Statut :** acceptée

## Le problème

Les règles de Memoa (durées, validation, synthèses) étaient mélangées avec du code technique, et certaines étaient écrites deux fois : une fois dans les formulaires, une fois dans l'API.

## La décision

Toutes les règles sont regroupées dans **`src/metier/`** : modèle de données, catégories, dates, règles de validation et synthèses. Ce dossier ne dépend ni de l'affichage ni de la base. L'interface **et** l'API l'utilisent.

## Pourquoi pas autre chose ?

- **Laisser les règles dans `src/lib`** : on ne voit pas où est le métier.
- **Mettre les règles seulement dans l'API** : le formulaire ne pourrait pas prévenir l'utilisateur avant d'envoyer.

## Conséquences

- Une règle n'est écrite qu'une fois : le formulaire et l'API ne peuvent pas se contredire.
- Le métier se teste facilement (`tests/regles.test.ts`, `tests/synthese.test.ts`, `tests/dates.test.ts`).
- Voir [couche-metier.md](../couche-metier.md).
