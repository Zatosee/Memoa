# ADR 0007 — Dates et heures manipulées comme des chaînes de caractères

**Statut :** acceptée

## Contexte

Une activité a lieu un jour donné, à des heures locales. Convertir en horodatages JavaScript provoque des décalages de fuseau (une activité du lundi qui s'affiche le dimanche).

## Décision

Les dates sont des chaînes **`AAAA-MM-JJ`** et les heures des chaînes **`HH:MM`**, en base comme dans le code (`src/lib/dates.ts`). Les calculs passent par des dates locales construites explicitement.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Objets Date / horodatages UTC | Source classique d'erreurs de fuseau. |
| Bibliothèque de dates (date-fns, Day.js) | Utile, mais une dépendance de plus pour une dizaine de fonctions. |

## Conséquences

- Aucun décalage de fuseau ; deux dates se comparent par simple comparaison de texte.
- Fonctions de dates à maintenir soi-même, d'où leurs tests (`tests/dates.test.ts`).
