# Les tests

J'ai écrit **25 tests automatisés** avec Vitest. Ils vérifient les parties où une erreur ne se verrait pas forcément à l'écran : les règles métier, les dates, les synthèses et l'API.

Les tests n'utilisent ni la vraie base ni Internet : pour l'API, Supabase est remplacé par un faux client.

## Lancer les tests

```bash
npm test
```

Résultat :

```
 ✓ tests/regles.test.ts      (5 tests)
 ✓ tests/dates.test.ts       (4 tests)
 ✓ tests/synthese.test.ts    (6 tests)
 ✓ tests/validation.test.ts  (5 tests)
 ✓ tests/api.test.ts         (5 tests)

 Tests  25 passed (25)
```

## La liste des tests

### Règles métier — `tests/regles.test.ts`

| N° | Ce qui est testé | Attendu |
| --- | --- | --- |
| 1 | Activité de 11:00 à 10:30 | Refusée |
| 2 | Période qui finit avant de commencer | Refusée |
| 3 | Avancement de 101 % ou de 12,5 % | Refusé |
| 4 | Mot de passe sans chiffre ou trop court | Refusé |
| 5 | Outils « VS Code », « VS Code », vide | Doublon et vide retirés |

### Dates — `tests/dates.test.ts`

| N° | Ce qui est testé | Attendu |
| --- | --- | --- |
| 6 | Durée de 09:00 à 11:30 | 150 minutes |
| 7 | Affichage d'une durée | « 2 h 30 », « 45 min » |
| 8 | Lundi de la semaine du 22/10/2025 | 20/10/2025 |
| 9 | Dernier jour de février 2026 | 28/02/2026 |

### Synthèses — `tests/synthese.test.ts`

Exemple : une semaine du 20 au 24 octobre 2025, mercredi non renseigné.

| N° | Ce qui est testé | Attendu |
| --- | --- | --- |
| 10 | Bornes de la semaine | Du lundi 20 au vendredi 24 |
| 11 | Total d'heures | 11 h |
| 12 | Catégorie principale | Développement |
| 13 | Jour non renseigné | Le mercredi est signalé |
| 14 | Texte de la synthèse | Contient les parties attendues |
| 15 | Période sans activité | « Aucune activité » |

### Validation de l'API — `tests/validation.test.ts`

| N° | Ce qui est testé | Attendu |
| --- | --- | --- |
| 16 | Titre vide | Refusé |
| 17 | Date au format 20/10/2025 | Refusée |
| 18 | Heure 25:00 | Refusée |
| 19 | Catégorie « sport » | Refusée |
| 20 | Outils en double | Doublon retiré |

### API — `tests/api.test.ts`

| N° | Ce qui est testé | Attendu |
| --- | --- | --- |
| 21 | `GET /api/health` | 200 |
| 22 | Route qui n'existe pas | 404 |
| 23 | Mauvaise méthode | 405 |
| 24 | Sans être connecté | 401 |
| 25 | Activité qui finit avant de commencer | 400 avec le message |

## Vérifié à la main

- `npm run typecheck` et `npm run build` : aucune erreur.
- Le schéma SQL s'applique sans erreur.
- Sans être connecté, aucune ligne de la base en ligne n'est visible (RLS).
- Le site et `/api/health` répondent sur Vercel.
- L'export PDF produit un fichier correct.

## Pas encore testé

- La sécurité RLS sur la vraie base (les tests utilisent un faux Supabase).
- L'affichage des pages.
- Le parcours complet en ligne avec un vrai compte.
