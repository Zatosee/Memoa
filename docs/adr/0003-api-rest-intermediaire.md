# ADR 0003 — Une API REST entre le site et la base

**Statut :** acceptée

## Le problème

Supabase peut être interrogé directement depuis le navigateur, mais la vérification des données et les messages d'erreur auraient été éparpillés dans l'interface.

## La décision

Toutes les données passent par une **API REST** (`api/`), une fonction serverless Vercel. Elle vérifie le jeton de connexion et les données, puis interroge la base. Le routeur est fait maison, sans framework.

## Pourquoi pas autre chose ?

- **Accès direct à Supabase** : plus simple, mais validation éparpillée.
- **Express** : trop lourd pour 21 routes.
- **GraphQL** : trop complexe pour des opérations simples.

## Conséquences

- Les données sont vérifiées au même endroit, avec des messages clairs.
- Le site ne dépend pas de la structure des tables.
- Une étape de plus entre le navigateur et la base.
