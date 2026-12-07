# ADR 0003 — Une API REST entre l'interface et la base

**Statut :** acceptée

## Contexte

Supabase permet d'interroger la base directement depuis le navigateur. Mais la validation des données, la logique de plusieurs requêtes (une activité et ses outils) et le format des erreurs seraient alors dispersés dans l'interface.

## Décision

Toutes les données passent par une **API REST** propre à Memoa (`api/`), exécutée comme une **fonction serverless Vercel**. Elle vérifie le jeton, valide les données, regroupe les requêtes et renvoie des erreurs au format unique `{ error: { code, message } }`. Le routeur est écrit pour le projet, sans framework, sur les objets standards `Request` et `Response`.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Accès direct à Supabase depuis l'interface | Plus simple, mais validation dispersée et interface liée à la structure des tables. |
| Express ou Fastify | Un framework complet est disproportionné pour 21 routes et alourdit la fonction serverless. |
| GraphQL | Puissant, mais complexité inutile pour des opérations CRUD simples. |

## Conséquences

- Validation centralisée et messages d'erreur clairs (testés dans `tests/validation.test.ts` et `tests/api.test.ts`).
- On peut modifier la base sans toucher à l'interface : elle ne dépend que des routes.
- Une requête de plus entre le navigateur et la base.
- L'authentification reste en direct avec Supabase Auth (pas d'intérêt à la faire transiter).
