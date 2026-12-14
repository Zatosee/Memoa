# ADR 0007 — Les dates sont des textes « AAAA-MM-JJ »

**Statut :** acceptée

## Le problème

Transformer les dates en objets JavaScript provoque des décalages de fuseau horaire (une activité du lundi peut s'afficher le dimanche).

## La décision

Les dates sont des textes **`AAAA-MM-JJ`** et les heures des textes **`HH:MM`**, en base comme dans le code (`src/metier/dates.ts`).

## Pourquoi pas autre chose ?

- **Objets Date** : source classique d'erreurs de fuseau.
- **Une bibliothèque de dates** : une dépendance de plus pour une dizaine de fonctions.

## Conséquences

- Aucun décalage de fuseau.
- Les fonctions de dates sont à maintenir soi-même, d'où leurs tests.
