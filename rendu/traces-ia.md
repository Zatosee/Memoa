# Traces d'utilisation de l'IA : écriture des tests

Ce document retrace comment j'ai utilisé un assistant IA de programmation pour écrire les tests automatisés de Memoa, et ce que j'ai vérifié moi-même.

## 1. Contexte

L'application fonctionnait déjà (interface, API, base Supabase), mais elle n'avait **aucun test automatisé**. J'ai avancé partie par partie : pour chaque partie de l'application, j'ai réfléchi à ce qu'il fallait vérifier, puis j'ai demandé à l'IA d'écrire les tests correspondants.

| | |
| --- | --- |
| Outil | Assistant IA de programmation, utilisé dans le dossier du projet |
| Ce que l'IA pouvait faire | Lire le code, créer les fichiers de test, lancer `npm test` |
| Ce que je gardais | Le choix de ce qui doit être testé, la relecture, la validation finale |

## 2. Échanges

### Étape 1 : mise en place et dates

**Ma demande :**

> Je voudrais ajouter des tests à mon projet. Il est fait avec Vite et TypeScript. Tu peux installer Vitest et ajouter une commande `npm test` ?
>
> Pour commencer, teste les fonctions de `src/lib/dates.ts`, parce qu'elles sont utilisées partout (journal, calendrier, synthèses) :
> - une activité de 09:00 à 11:30 doit durer 150 minutes ;
> - 150 minutes doit s'afficher « 2 h 30 » et 45 minutes « 45 min » ;
> - le lundi de la semaine du mercredi 22 octobre 2025 doit être le 20 ;
> - le dernier jour de février 2026 doit être le 28.

**Réponse de l'IA :** elle a installé Vitest, ajouté `npm test` et `npm run test:watch` dans `package.json`, créé `vitest.config.ts` et écrit les **4 tests** dans `tests/dates.test.ts`. Les 4 passent.

### Étape 2 : les synthèses

**Ma demande :**

> Maintenant la génération des synthèses (`src/lib/synthesis.ts`), c'est la fonctionnalité principale de l'appli. Prends une semaine d'exemple du lundi 20 au vendredi 24 octobre 2025, avec des activités tous les jours sauf le mercredi. Je veux vérifier :
> - qu'une semaine va bien du lundi au vendredi ;
> - que le total d'heures est juste ;
> - que la catégorie où j'ai passé le plus de temps sort en premier ;
> - que le mercredi est signalé comme jour non renseigné ;
> - que le texte contient bien les parties « Résumé », « Réalisations principales » et « Points à aborder avec le tuteur » ;
> - qu'une période sans activité affiche un message et ne plante pas.

**Réponse de l'IA :** elle a écrit **6 tests** dans `tests/synthese.test.ts`. La semaine d'exemple contient 5 activités (11 h au total, développement en premier). Elle a fixé la date du jour au vendredi 24 octobre 2025 dans le test : sinon, le calcul des jours manquants dépendrait du jour où on lance les tests. Les 6 passent.

### Étape 3 : la validation des données

**Ma demande :**

> Ensuite l'API : il faut vérifier qu'elle refuse les mauvaises données (fichier `api/_lib/validation.ts`) :
> - un titre vide ;
> - une date au format 20/10/2025 au lieu de 2025-10-20 ;
> - une heure qui n'existe pas, comme 25:00 ;
> - une catégorie qui n'existe pas, par exemple « sport ».
>
> Et aussi que si on met deux fois le même outil, le doublon est enlevé.

**Réponse de l'IA :** elle a écrit **5 tests** dans `tests/validation.test.ts`. Pour la date et l'heure, elle vérifie aussi qu'une valeur correcte est bien acceptée. Les 5 passent.

### Étape 4 : les réponses de l'API

**Ma demande :**

> Dernière partie, les réponses de l'API. Je ne veux pas que les tests utilisent ma vraie base Supabase. Tu peux faire un faux Supabase ? Je veux tester :
> - que `/api/health` répond ;
> - qu'une route qui n'existe pas renvoie 404 ;
> - qu'une méthode non prévue renvoie 405 ;
> - qu'on ne peut pas voir les activités sans être connecté (401) ;
> - qu'une activité qui finit avant de commencer est refusée (400) avec un message clair.

**Réponse de l'IA :** elle a écrit **5 tests** dans `tests/api.test.ts`. Elle a remplacé Supabase par un faux client qui n'accepte qu'un seul jeton (« bon-jeton ») : on peut donc tester un utilisateur connecté et un utilisateur non connecté, sans base de données ni Internet. Les 5 passent.

### Étape 5 : le document

**Ma demande :**

> Fais-moi un document qui liste les 20 tests avec ce qu'ils vérifient et le résultat attendu, et ajoute une partie « Tests » dans le README.

**Réponse de l'IA :** elle a écrit [tests.md](../docs/tests.md) (tableau des 20 tests, vérifications faites à la main, ce qui n'est pas testé) et ajouté la partie « Tests » au README.

### Résultat final

```
 ✓ tests/dates.test.ts       (4 tests)
 ✓ tests/validation.test.ts  (5 tests)
 ✓ tests/synthese.test.ts    (6 tests)
 ✓ tests/api.test.ts         (5 tests)

      Tests  20 passed (20)
```

## 3. Ce que j'ai vérifié

- J'ai relu chaque test et vérifié que je comprenais ce qu'il teste et pourquoi.
- J'ai relancé `npm test` moi-même : 20 / 20.
- J'ai vérifié les valeurs attendues à la main, par exemple :
  - 09:00 → 11:30 = 2 h 30 = 150 minutes ;
  - le 22 octobre 2025 est un mercredi, donc le lundi est le 20 ;
  - total de la semaine d'exemple : 3 h + 1 h + 2 h + 3 h + 2 h = 11 h.
- J'ai vérifié qu'un test échoue bien quand on casse le code : en ajoutant volontairement 1 minute au calcul de la durée (`durationMin`), **2 tests échouent** (durée d'une activité et total de la semaine). J'ai ensuite remis le code d'origine : 20 / 20.

## 4. Ce que je retiens

| Point positif | Limite |
| --- | --- |
| L'IA a mis en place Vitest et le faux client Supabase très vite | Il faut lui dire précisément quoi tester pour obtenir des tests simples et utiles |
| Avancer partie par partie m'a permis de relire chaque fichier au fur et à mesure | Il faut relire chaque test : un test qui passe ne prouve pas qu'il vérifie la bonne chose |
| Elle a pensé à fixer la date du jour dans les tests des synthèses | Les politiques RLS de la vraie base ne sont pas testées : le faux Supabase ne les applique pas |

C'est moi qui décide **quoi** tester. L'IA est efficace pour écrire le code des tests, mais c'est à moi de vérifier qu'ils ont du sens.
