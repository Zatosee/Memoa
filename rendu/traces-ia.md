# Traces d'utilisation de l'IA

Ce document retrace comment j'ai utilisé un assistant IA de programmation sur Memoa, et ce que j'ai vérifié moi-même. Il y a deux parties :

1. la création de l'API REST entre l'interface et Supabase ;
2. l'écriture des tests automatisés.

| | |
| --- | --- |
| Outil | Assistant IA de programmation, utilisé dans le dossier du projet |
| Ce que l'IA pouvait faire | Lire le code, créer et modifier des fichiers, lancer les commandes (`npm run typecheck`, `npm test`) |
| Ce que je gardais | Les choix de conception, la relecture, les essais et la validation finale |

---

## Partie 1 : création de l'API REST

### 1. Contexte

Supabase permet d'appeler la base directement depuis le navigateur. Mais dans ce cas, les règles (titre obligatoire, heure de fin après l'heure de début, catégories autorisées…) se retrouvent dispersées dans les pages, et l'interface dépend directement des noms des tables. Le cours demandait aussi une API entre la couche métier et l'interface.

J'ai donc décidé d'ajouter une **API REST** qui « enveloppe » Supabase : l'interface parle uniquement à l'API, et c'est l'API qui parle à la base.

### 2. Échanges

#### Étape 1 : la structure de l'API

**Ma demande :**

> Je veux ajouter une API REST à Memoa, entre l'interface et Supabase. Le site est hébergé sur Vercel, donc je voudrais que l'API soit une fonction Vercel dans un dossier `api/`, en TypeScript.
>
> Je préfère ne pas ajouter de framework comme Express : fais un petit routeur simple qui gère les chemins avec un paramètre (`/activites/:id`). Je veux :
> - toutes les routes sous `/api` ;
> - une route `/api/health` pour vérifier que l'API répond ;
> - une erreur 404 si la route n'existe pas et 405 si la méthode n'est pas la bonne ;
> - toujours le même format d'erreur en JSON, avec un code et un message en français.

**Réponse de l'IA :** elle a créé :
- `api/index.ts`, le point d'entrée de la fonction Vercel ;
- `api/_lib/http.ts`, avec le routeur, les réponses JSON et la classe `HttpError` ;
- `api/_lib/app.ts`, qui enregistre les routes et transforme toutes les erreurs au format `{ error: { code, message } }`.

Elle a aussi ajouté une règle dans `vercel.json` pour envoyer toutes les requêtes `/api/*` vers la même fonction.

**Ce que j'ai fait :** j'ai lancé l'API en local et appelé `/api/health`, une route inconnue et une mauvaise méthode pour voir les réponses.

#### Étape 2 : la connexion à Supabase et la sécurité

**Ma demande :**

> Maintenant il faut que l'API se connecte à Supabase. Je ne veux pas mettre la clé secrète `service_role` sur le serveur : si une route a un bug, quelqu'un pourrait lire les données de tout le monde.
>
> L'idée : l'interface envoie le jeton de connexion de l'utilisateur dans l'en-tête `Authorization`, l'API vérifie qu'il est valide, puis interroge Supabase avec la clé publique **et** ce jeton. Comme ça, les règles RLS que j'ai mises sur les tables s'appliquent aussi aux requêtes de l'API.
>
> - Sans jeton ou avec un jeton invalide : erreur 401.
> - Si les variables Supabase ne sont pas configurées : erreur 503 avec un message clair.
> - Traduis les erreurs de PostgreSQL en erreurs HTTP compréhensibles (404, 409, 400…).

**Réponse de l'IA :** elle a écrit `api/_lib/supabase.ts` :
- `requireUser` lit le jeton, le vérifie avec Supabase et renvoie un client qui agit au nom de l'utilisateur ;
- `authed` enveloppe une route pour la rendre réservée aux utilisateurs connectés ;
- `unwrap` transforme les codes d'erreur de PostgreSQL en erreurs HTTP : ligne introuvable → 404, doublon → 409, contrainte non respectée → 400, autre → 500.

**Ce que j'ai fait :** j'ai vérifié dans Supabase que les politiques RLS existent bien sur chaque table, puisque c'est sur elles que repose la sécurité.

#### Étape 3 : la validation des données

**Ma demande :**

> Ajoute un fichier qui regroupe toutes les vérifications des données reçues, pour ne pas les répéter dans chaque route :
> - texte obligatoire ou facultatif, avec une longueur maximale ;
> - date au format AAAA-MM-JJ et heure au format HH:MM, qui existent vraiment ;
> - valeur choisie dans une liste (catégories, statut, type de période) ;
> - liste d'outils sans doublons ;
> - identifiants au bon format.
>
> Si une donnée est invalide, renvoie une erreur 400 avec un message qui dit quel champ pose problème.

**Réponse de l'IA :** elle a écrit `api/_lib/validation.ts` avec une petite fonction par type de donnée (`texte`, `date`, `heure`, `choix`, `listeTextes`, `idParam`…). Chaque fonction renvoie la valeur propre ou lève une erreur 400.

#### Étape 4 : les routes

**Ma demande :**

> Fais les routes pour chaque partie de l'appli, avec les opérations classiques (lister, créer, lire, modifier, supprimer) :
> - `/profil` : lire, modifier (sans pouvoir changer l'identifiant ni l'e-mail) et supprimer son compte ;
> - `/activites` : avec des filtres par dates, catégorie et projet. Une activité finit forcément après avoir commencé. Les outils sont dans une table à part (`outils` + `activite_outil`), mais l'interface doit juste recevoir une liste de noms ;
> - `/projets` ;
> - `/syntheses`, plus une route pour créer un lien de partage valable 30 jours ;
> - `/partages/:jeton` : publique, pour que le tuteur lise la synthèse sans compte.

**Réponse de l'IA :** elle a écrit les quatre fichiers de `api/_lib/routes/` (`profil.ts`, `activites.ts`, `projets.ts`, `syntheses.ts`). Par exemple, pour les activités :
- l'API ajoute elle-même l'identifiant de l'utilisateur, l'interface ne peut pas le choisir ;
- les outils sont créés s'ils n'existent pas encore, puis reliés à l'activité ;
- les heures sont renvoyées au format `HH:MM`.

La lecture d'un lien de partage passe par la fonction SQL `lire_partage`, qui ne renvoie que ce que le tuteur a besoin de voir (pas l'e-mail, pas les activités).

#### Étape 5 : brancher l'interface sur l'API

**Ma demande :**

> Dernière étape : écris `src/lib/supabaseApi.ts`, l'implémentation du contrat `Api` qui fait passer l'interface par l'API. La connexion et l'inscription restent avec Supabase Auth. Pour tout le reste, envoie le jeton de l'utilisateur à l'API. Les pages ne doivent pas changer, elles utilisent déjà le contrat `Api`.

**Réponse de l'IA :** elle a écrit `supabaseApi.ts` : chaque méthode du contrat `Api` fait maintenant un appel `fetch` vers `/api/...` avec le jeton. Si l'API renvoie une erreur, son message est affiché dans l'interface. Les pages n'ont pas eu besoin de changer.

### 3. Ce que j'ai vérifié

- `npm run typecheck` sur l'interface et sur l'API : aucune erreur.
- J'ai testé à la main sur le site déployé : `/api/health`, une route privée sans être connecté (401), un faux jeton (401), une route inconnue (404), une mauvaise méthode (405).
- J'ai testé l'envoi de données invalides : heures inversées, catégorie inconnue, date mal écrite. L'API répond bien 400 avec le bon message.
- En lisant les tables avec la clé publique sans être connecté, aucune ligne n'est visible : la RLS protège bien les données.

### 4. Ce que je retiens

| Point positif | Limite |
| --- | --- |
| Toutes les règles sont au même endroit, et les messages d'erreur sont clairs | Une requête de plus entre l'interface et la base, donc un peu plus lent |
| Grâce à la RLS, même un bug dans une route ne donne pas accès aux données des autres | Il a fallu bien expliquer à l'IA le fonctionnement du jeton et de la RLS pour qu'elle n'utilise pas la clé secrète |
| Le contrat `Api` existait déjà : les pages n'ont pas eu besoin de changer | J'ai dû relire chaque route pour comprendre comment les tables de liaison sont gérées |

---

## Partie 2 : écriture des tests

### 1. Contexte

L'application fonctionnait déjà (interface, API, base Supabase), mais elle n'avait **aucun test automatisé**. J'ai avancé partie par partie : pour chaque partie de l'application, j'ai réfléchi à ce qu'il fallait vérifier, puis j'ai demandé à l'IA d'écrire les tests correspondants.

### 2. Échanges

#### Étape 1 : mise en place et dates

**Ma demande :**

> Je voudrais ajouter des tests à mon projet. Il est fait avec Vite et TypeScript. Tu peux installer Vitest et ajouter une commande `npm test` ?
>
> Pour commencer, teste les fonctions de `src/lib/dates.ts`, parce qu'elles sont utilisées partout (journal, calendrier, synthèses) :
> - une activité de 09:00 à 11:30 doit durer 150 minutes ;
> - 150 minutes doit s'afficher « 2 h 30 » et 45 minutes « 45 min » ;
> - le lundi de la semaine du mercredi 22 octobre 2025 doit être le 20 ;
> - le dernier jour de février 2026 doit être le 28.

**Réponse de l'IA :** elle a installé Vitest, ajouté `npm test` et `npm run test:watch` dans `package.json`, créé `vitest.config.ts` et écrit les **4 tests** dans `tests/dates.test.ts`. Les 4 passent.

#### Étape 2 : les synthèses

**Ma demande :**

> Maintenant la génération des synthèses (`src/lib/synthesis.ts`), c'est la fonctionnalité principale de l'appli. Prends une semaine d'exemple du lundi 20 au vendredi 24 octobre 2025, avec des activités tous les jours sauf le mercredi. Je veux vérifier :
> - qu'une semaine va bien du lundi au vendredi ;
> - que le total d'heures est juste ;
> - que la catégorie où j'ai passé le plus de temps sort en premier ;
> - que le mercredi est signalé comme jour non renseigné ;
> - que le texte contient bien les parties « Résumé », « Réalisations principales » et « Points à aborder avec le tuteur » ;
> - qu'une période sans activité affiche un message et ne plante pas.

**Réponse de l'IA :** elle a écrit **6 tests** dans `tests/synthese.test.ts`. La semaine d'exemple contient 5 activités (11 h au total, développement en premier). Elle a fixé la date du jour au vendredi 24 octobre 2025 dans le test : sinon, le calcul des jours manquants dépendrait du jour où on lance les tests. Les 6 passent.

#### Étape 3 : la validation des données

**Ma demande :**

> Ensuite l'API : il faut vérifier qu'elle refuse les mauvaises données (fichier `api/_lib/validation.ts`) :
> - un titre vide ;
> - une date au format 20/10/2025 au lieu de 2025-10-20 ;
> - une heure qui n'existe pas, comme 25:00 ;
> - une catégorie qui n'existe pas, par exemple « sport ».
>
> Et aussi que si on met deux fois le même outil, le doublon est enlevé.

**Réponse de l'IA :** elle a écrit **5 tests** dans `tests/validation.test.ts`. Pour la date et l'heure, elle vérifie aussi qu'une valeur correcte est bien acceptée. Les 5 passent.

#### Étape 4 : les réponses de l'API

**Ma demande :**

> Dernière partie, les réponses de l'API. Je ne veux pas que les tests utilisent ma vraie base Supabase. Tu peux faire un faux Supabase ? Je veux tester :
> - que `/api/health` répond ;
> - qu'une route qui n'existe pas renvoie 404 ;
> - qu'une méthode non prévue renvoie 405 ;
> - qu'on ne peut pas voir les activités sans être connecté (401) ;
> - qu'une activité qui finit avant de commencer est refusée (400) avec un message clair.

**Réponse de l'IA :** elle a écrit **5 tests** dans `tests/api.test.ts`. Elle a remplacé Supabase par un faux client qui n'accepte qu'un seul jeton (« bon-jeton ») : on peut donc tester un utilisateur connecté et un utilisateur non connecté, sans base de données ni Internet. Les 5 passent.

#### Étape 5 : le document

**Ma demande :**

> Fais-moi un document qui liste les 20 tests avec ce qu'ils vérifient et le résultat attendu, et ajoute une partie « Tests » dans le README.

**Réponse de l'IA :** elle a écrit [tests.md](../docs/tests.md) (tableau des 20 tests, vérifications faites à la main, ce qui n'est pas testé) et ajouté la partie « Tests » au README.

#### Résultat final

```
 ✓ tests/dates.test.ts       (4 tests)
 ✓ tests/validation.test.ts  (5 tests)
 ✓ tests/synthese.test.ts    (6 tests)
 ✓ tests/api.test.ts         (5 tests)

      Tests  20 passed (20)
```

### 3. Ce que j'ai vérifié

- J'ai relu chaque test et vérifié que je comprenais ce qu'il teste et pourquoi.
- J'ai relancé `npm test` moi-même : 20 / 20.
- J'ai vérifié les valeurs attendues à la main, par exemple :
  - 09:00 → 11:30 = 2 h 30 = 150 minutes ;
  - le 22 octobre 2025 est un mercredi, donc le lundi est le 20 ;
  - total de la semaine d'exemple : 3 h + 1 h + 2 h + 3 h + 2 h = 11 h.
- J'ai vérifié qu'un test échoue bien quand on casse le code : en ajoutant volontairement 1 minute au calcul de la durée (`durationMin`), **2 tests échouent** (durée d'une activité et total de la semaine). J'ai ensuite remis le code d'origine : 20 / 20.

### 4. Ce que je retiens

| Point positif | Limite |
| --- | --- |
| L'IA a mis en place Vitest et le faux client Supabase très vite | Il faut lui dire précisément quoi tester pour obtenir des tests simples et utiles |
| Avancer partie par partie m'a permis de relire chaque fichier au fur et à mesure | Il faut relire chaque test : un test qui passe ne prouve pas qu'il vérifie la bonne chose |
| Elle a pensé à fixer la date du jour dans les tests des synthèses | Les politiques RLS de la vraie base ne sont pas testées : le faux Supabase ne les applique pas |

C'est moi qui décide **quoi** tester. L'IA est efficace pour écrire le code des tests, mais c'est à moi de vérifier qu'ils ont du sens.
