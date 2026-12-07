# La couche métier de Memoa

La couche métier regroupe les **règles propres à Memoa**, indépendamment de l'affichage et du stockage : ce qu'est une activité valide, comment on calcule une durée, comment on découpe une période, comment on rédige une synthèse.

Elle se trouve dans `src/lib/` (côté navigateur) et, pour les règles de validation, dans `api/_lib/validation.ts` (côté serveur). Elle est entièrement couverte par des tests automatisés (voir [tests.md](tests.md)).

---

## 1. Le modèle métier

Les objets manipulés sont définis une seule fois, dans `src/lib/types.ts`. L'interface **et** l'API importent ces mêmes types, ce qui garantit qu'elles parlent la même langue.

| Objet | Champs principaux | Règles |
| --- | --- | --- |
| `Profil` | prénom, nom, statut, formation, entreprise, poste, tuteur, rythme, rappels | `statut` vaut `alternant` ou `stagiaire` ; `id` et `email` ne sont jamais modifiables |
| `Activite` | date, titre, description, heure de début et de fin, catégorie, projet, outils | Titre obligatoire ; la fin est après le début ; 5 catégories possibles ; projet facultatif ; 30 outils maximum |
| `Projet` | nom, description, catégorie, avancement, statut | Avancement entier de 0 à 100 ; statut `en_cours` ou `termine` |
| `Synthese` | type de période, date de début et de fin, contenu, date de génération | Type : `jour`, `semaine`, `mois`, `annee` ; la fin ne précède pas le début |
| `SynthesePartagee` | auteur, entreprise, période, contenu | Ce que voit le tuteur : **rien d'autre** (pas d'e-mail, pas d'activités détaillées) |

Les cinq catégories (`src/lib/categories.ts`) portent chacune un libellé et une couleur, réutilisés dans le journal, le calendrier, les synthèses et le PDF : Développement, Réunion, Support, Documentation, Formation.

---

## 2. Les modules métier

| Module | Rôle | Fonctions principales |
| --- | --- | --- |
| `src/lib/synthesis.ts` | Cœur de Memoa : calcul et rédaction des synthèses | `bornesPeriode`, `decalerPeriode`, `joursOuvres`, `calculerStats`, `redigerSynthese` |
| `src/lib/dates.ts` | Calendrier et durées, sans décalage de fuseau | `startOfWeek`, `endOfMonth`, `durationMin`, `formatDuration`, `formatRange` |
| `src/lib/pdf.ts` | Mise en page du PDF de synthèse | `exporterPdf` (jsPDF, format A4) |
| `src/lib/categories.ts` | Référentiel des catégories et outils suggérés | `CATEGORIES`, `CATEGORIE_LIST`, `OUTILS_SUGGERES` |
| `src/lib/store.tsx` | État partagé et orchestration des cas d'utilisation | `StoreProvider`, `useStore` |
| `api/_lib/validation.ts` | Règles de validation appliquées côté serveur | `texte`, `date`, `heure`, `choix`, `entier`, `listeTextes`, `email` |

### 2.1 Génération d'une synthèse (`synthesis.ts`)

C'est la fonction phare (US09, US10, US11). Elle se fait en trois étapes, sans service extérieur ni IA ([ADR 0005](adr/0005-synthese-calculee-localement.md)).

```mermaid
flowchart LR
    A["Type de période<br/>+ date de référence"] --> B["bornesPeriode()<br/>début, fin"]
    B --> C["calculerStats()<br/>totaux, catégories,<br/>outils, projets,<br/>jours manquants"]
    D["Activités<br/>+ projets"] --> C
    C --> E["redigerSynthese()<br/>texte en 4 parties"]
    E --> F["Relecture et correction<br/>par l'utilisateur"]
    F --> G["Enregistrement · PDF · Partage"]
```

**Étape 1 — bornes de la période** (`bornesPeriode`)

| Type | Début | Fin |
| --- | --- | --- |
| Jour | le jour choisi | le même jour |
| Semaine | lundi | **vendredi** (les week-ends ne sont pas travaillés) |
| Mois | le 1er | le dernier jour, années bissextiles comprises |
| Année | 1er janvier | 31 décembre |

**Étape 2 — statistiques** (`calculerStats`)

- ne garde que les activités de la période, triées par date puis heure ;
- durée totale, durée et part de chaque catégorie (triées de la plus grande à la plus petite) ;
- durée par outil et par projet ;
- jours ouvrés renseignés / attendus / manquants. Les week-ends et les **jours futurs** ne comptent pas : on ne reproche pas à l'utilisateur un vendredi qui n'est pas encore arrivé.

**Étape 3 — rédaction** (`redigerSynthese`)

1. **Résumé** : nombre d'activités, durée totale, catégorie principale avec sa part, projet principal, trois outils les plus utilisés.
2. **Réalisations principales** : les cinq activités les plus longues, avec leur durée et leur description.
3. **Répartition du temps** : une ligne par catégorie.
4. **Points à aborder avec le tuteur** : les journées non renseignées (pas pour une synthèse annuelle, où la liste serait illisible).

Le texte est rédigé à la première personne, pour être collé tel quel dans un rapport ou un e-mail, et reste modifiable avant l'enregistrement.

### 2.2 Gestion des dates (`dates.ts`)

Les dates sont des chaînes `AAAA-MM-JJ` et les heures des chaînes `HH:MM` ([ADR 0007](adr/0007-dates-en-chaines.md)). Les durées se calculent en minutes (`durationMin`) et ne sont jamais négatives. L'affichage est en français : « Lundi 20 octobre 2025 », « du 20 au 24 octobre 2025 », « 2 h 30 ».

### 2.3 Règles de validation (`validation.ts`)

Les règles métier sont vérifiées **côté serveur**, avant d'atteindre la base, avec un message lisible par l'utilisateur :

| Règle | Message renvoyé (400) |
| --- | --- |
| L'heure de fin est après l'heure de début | « L'heure de fin doit être après l'heure de début. » |
| La catégorie fait partie des cinq | « « categorie » doit valoir : developpement, reunion, … » |
| Le titre est obligatoire | « « titre » est obligatoire. » |
| La fin d'une synthèse ne précède pas son début | « La date de fin doit être après la date de début. » |
| L'avancement d'un projet est entre 0 et 100 | « « avancement » doit être un entier entre 0 et 100. » |

La base de données répète les règles essentielles sous forme de contraintes SQL (par exemple `heure_fin > heure_debut`) : une règle oubliée dans l'API serait quand même bloquée.

---

## 3. L'API entre la couche métier et l'interface

L'interface n'appelle jamais directement Supabase ni `fetch`. Elle passe par un **contrat unique**, l'interface TypeScript `Api` (`src/lib/api.ts`) ([ADR 0004](adr/0004-contrat-api-deux-implementations.md)).

```mermaid
classDiagram
    class Api {
        <<interface>>
        +mode : 'supabase' | 'demo'
        +getSession() Session
        +signUp(Inscription)
        +signIn(email, motDePasse, seSouvenir)
        +resetPassword(email)
        +updatePassword(motDePasse)
        +signOut()
        +getProfil() Profil
        +updateProfil(Partial~Profil~) Profil
        +deleteAccount()
        +listActivites() Activite[]
        +createActivite(ActiviteInput) Activite
        +updateActivite(id, ActiviteInput) Activite
        +deleteActivite(id)
        +listProjets() Projet[]
        +createProjet(ProjetInput) Projet
        +updateProjet(id, ProjetInput) Projet
        +deleteProjet(id)
        +listSyntheses() Synthese[]
        +saveSynthese(SyntheseInput, id?) Synthese
        +createPartage(syntheseId, email) string
        +getPartage(jeton) SynthesePartagee
    }
    class supabaseApi {
        Supabase Auth + fetch /api/*
    }
    class demoApi {
        localStorage
    }
    Api <|.. supabaseApi
    Api <|.. demoApi
```

| Méthode du contrat | Cas d'utilisation | En ligne (`supabaseApi`) | Démo (`demoApi`) |
| --- | --- | --- | --- |
| `signUp`, `signIn`, `signOut` | Créer un compte, se connecter (US01, US02) | Supabase Auth | `localStorage`, mot de passe haché SHA-256 |
| `listActivites`, `createActivite`, `updateActivite`, `deleteActivite` | Saisir, modifier, supprimer une activité (US03 à US06) | `GET/POST/PUT/DELETE /api/activites` | `localStorage` |
| `listProjets`, `createProjet`… | Gérer ses projets (US12) | `/api/projets` | `localStorage` |
| `saveSynthese`, `listSyntheses` | Enregistrer une synthèse (US09 à US11) | `/api/syntheses` | `localStorage` |
| `createPartage`, `getPartage` | Partager par lien, lire sans compte (US13) | `/api/syntheses/:id/partages`, `/api/partages/:jeton` | `localStorage` (même navigateur) |
| `getProfil`, `updateProfil`, `deleteAccount` | Gérer son profil, supprimer son compte (US14) | `/api/profil` | `localStorage` |

**Règles que toute implémentation doit respecter** :

- un utilisateur ne voit et ne modifie que ses propres données ;
- supprimer un projet **conserve** ses activités, qui sont détachées ;
- régénérer une synthèse met à jour la même synthèse, sans doublon ;
- un lien de partage expire au bout de 30 jours et ne donne que le strict nécessaire ;
- supprimer le compte efface toutes les données liées, y compris les liens de partage.

Les erreurs remontent toujours sous la même forme : une exception avec un message en français, que l'interface affiche telle quelle.

---

## 4. État partagé (`store.tsx`)

`store.tsx` est le chef d'orchestre des cas d'utilisation côté interface. Il fournit à toutes les pages, via un contexte Preact :

- la session et le profil ;
- les listes d'activités, de projets et de synthèses ;
- les actions (créer, modifier, supprimer) qui appellent le contrat `Api` puis mettent la liste à jour **en mémoire**, sans tout recharger ;
- l'ouverture des fenêtres « Nouvelle activité » et « Nouveau projet », accessibles depuis n'importe quel écran.
