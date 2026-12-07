# Tests de Memoa

## 1. Ce que j'ai testé et pourquoi

J'ai écrit **20 tests automatisés** avec Vitest. Ils portent sur les parties de l'application où une erreur passerait inaperçue à l'écran :

- les **calculs de dates et de durées** (utilisés partout : journal, calendrier, synthèses) ;
- la **génération des synthèses**, qui est la fonctionnalité principale ;
- la **validation des données** côté API ;
- les **réponses de l'API** (codes HTTP, connexion obligatoire).

Les tests n'utilisent ni la vraie base ni Internet : pour l'API, Supabase est remplacé par un faux client.

## 2. Lancer les tests

```bash
npm test
```

Résultat obtenu :

```
 ✓ tests/dates.test.ts       (4 tests)
 ✓ tests/validation.test.ts  (5 tests)
 ✓ tests/synthese.test.ts    (6 tests)
 ✓ tests/api.test.ts         (5 tests)

 Test Files  4 passed (4)
      Tests  20 passed (20)
```

## 3. Liste des tests

### Dates et durées — `tests/dates.test.ts`

| N° | Test | Résultat attendu | Résultat |
| --- | --- | --- | --- |
| 1 | Durée d'une activité de 09:00 à 11:30 | 150 minutes | ✅ |
| 2 | Affichage d'une durée | 150 → « 2 h 30 », 45 → « 45 min » | ✅ |
| 3 | Lundi de la semaine du mercredi 22/10/2025 | 20/10/2025 | ✅ |
| 4 | Dernier jour de février 2026 | 28/02/2026 | ✅ |

### Génération des synthèses — `tests/synthese.test.ts`

Données d'exemple : une semaine du 20 au 24 octobre 2025, avec le mercredi non renseigné.

| N° | Test | Résultat attendu | Résultat |
| --- | --- | --- | --- |
| 5 | Bornes d'une semaine | Du lundi 20 au vendredi 24 | ✅ |
| 6 | Total d'heures de la semaine | 11 h | ✅ |
| 7 | Catégorie principale | Développement en premier | ✅ |
| 8 | Jour non renseigné | Le mercredi 22 est signalé | ✅ |
| 9 | Texte de la synthèse | Contient « Résumé », « Réalisations principales », « Points à aborder avec le tuteur » | ✅ |
| 10 | Période sans activité | Message « Aucune activité » | ✅ |

### Validation des données — `tests/validation.test.ts`

| N° | Test | Résultat attendu | Résultat |
| --- | --- | --- | --- |
| 11 | Titre vide | Refusé (« obligatoire ») | ✅ |
| 12 | Date au format 20/10/2025 | Refusée ; 2025-10-20 acceptée | ✅ |
| 13 | Heure 25:00 | Refusée ; 09:30 acceptée | ✅ |
| 14 | Catégorie « sport » | Refusée | ✅ |
| 15 | Outils en double | Doublon supprimé | ✅ |

### API REST — `tests/api.test.ts`

| N° | Test | Résultat attendu | Résultat |
| --- | --- | --- | --- |
| 16 | `GET /api/health` | 200 et `{ status: "ok" }` | ✅ |
| 17 | Route qui n'existe pas | 404 | ✅ |
| 18 | `PATCH /api/activites` (méthode non prévue) | 405 | ✅ |
| 19 | `GET /api/activites` sans être connecté | 401 | ✅ |
| 20 | Activité qui finit avant de commencer | 400 avec le message d'erreur | ✅ |

## 4. Vérifications faites à la main

| Élément | Vérification | Résultat |
| --- | --- | --- |
| Typage | `npm run typecheck` | Aucune erreur |
| Build | `npm run build` | Réussi |
| Schéma SQL | Migration exécutée sur un PostgreSQL local | Appliquée sans erreur |
| Sécurité RLS | Lecture des tables en ligne sans être connecté | Aucune ligne visible |
| Site en ligne | Pages et `/api/health` sur Vercel | Conformes |
| Export PDF | Génération d'une synthèse en PDF | Fichier correct |

## 5. Ce qui n'est pas testé

- Les politiques RLS sur la vraie base (les tests de l'API utilisent un faux Supabase).
- L'affichage des pages (pas de tests d'interface).
- Le parcours complet en ligne avec un vrai compte, et la réinitialisation du mot de passe par e-mail.
