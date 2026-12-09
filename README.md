# Memoa

Journal de bord pour alternants et stagiaires : on note ses missions chaque jour, Memoa génère les synthèses (jour, semaine, mois, année), les exporte en PDF et les partage au tuteur par un lien en lecture seule.

Projet personnel – Développement logiciel – Steve Saissac.

Site en ligne : https://memoa-rho.vercel.app

## Où trouver quoi

Le rendu du projet est découpé en plusieurs documents. Ce tableau indique où se trouve chaque élément attendu.

| Élément | Où le trouver |
| --- | --- |
| Rapport de conception (besoins, personas, maquettes commentées, choix) | [rendu/Rapport_Developpement_Logiciel.docx](rendu/Rapport_Developpement_Logiciel.docx) |
| User stories et backlog (US01 à US14, priorités) | Rapport, section « User stories » ; [docs/tracabilite.md](docs/tracabilite.md) pour leur état |
| Diagramme de cas d'utilisation | `diagrammes/memoa-cas-utilisation.drawio` |
| Diagramme entité-association et schéma de la base | `diagrammes/memoa-modele-donnees.drawio` ; [section 7](#7-la-base-de-données-supabase) ; `supabase/migrations/` (SQL) |
| Architecture : C4 niveaux 1 et 2, couches, déploiement | [docs/architecture.md](docs/architecture.md) ; `diagrammes/memoa-c4.drawio` |
| Décisions d'architecture (ADR) | [docs/adr/](docs/adr/README.md) (10 décisions) |
| Couche métier et API entre la couche métier et l'interface | [docs/couche-metier.md](docs/couche-metier.md) ; `src/lib/` |
| API REST (routes, validation, erreurs) | [section 6](#6-lapi-rest) ; `api/` |
| Maquettes et prototype | Figma (lien dans le rapport) ; PDF des maquettes rendu à part |
| Interface (pages et écrans) | [section 4](#4-le-logiciel-interface) ; `src/pages/`, `src/components/` |
| Tests : stratégie, liste, résultats | [docs/tests.md](docs/tests.md) ; `tests/` ; commande `npm test` |
| Traces d'utilisation de l'IA (écriture des tests) | [rendu/traces-ia.md](rendu/traces-ia.md) |
| Traçabilité besoins → conception → réalisation → résultats | [docs/tracabilite.md](docs/tracabilite.md) |
| Installation, déploiement, dépannage | Sections [8](#8-installation-et-lancement) à [10](#10-déploiement-sur-vercel) et [15](#15-dépannage) |

## Sommaire

1. [Présentation](#1-présentation)
2. [Technologies](#2-technologies)
3. [Architecture générale](#3-architecture-générale)
4. [Le logiciel (interface)](#4-le-logiciel-interface)
5. [Authentification](#5-authentification)
6. [L'API REST](#6-lapi-rest)
7. [La base de données Supabase](#7-la-base-de-données-supabase)
8. [Installation et lancement](#8-installation-et-lancement)
9. [Mise en place de Supabase](#9-mise-en-place-de-supabase)
10. [Déploiement sur Vercel](#10-déploiement-sur-vercel)
11. [Vérifications réalisées](#11-vérifications-réalisées)
12. [Structure du projet](#12-structure-du-projet)
13. [User stories couvertes](#13-user-stories-couvertes)
14. [Limites connues et pistes d'amélioration](#14-limites-connues-et-pistes-damélioration)
15. [Dépannage](#15-dépannage)

---

## 1. Présentation

### Le besoin

Un alternant ou un stagiaire doit régulièrement rendre compte de son activité : points avec le tuteur, comptes rendus pour l'école, rapport de fin d'année. Sans trace écrite au fil de l'eau, il est difficile de se souvenir de ce qui a été fait trois mois plus tôt.

Memoa répond à ce besoin en deux temps :

- **au quotidien**, l'utilisateur saisit ses activités en moins d'une minute (titre, horaires, catégorie, outils, projet) ;
- **à la demande**, l'application calcule une synthèse de la période choisie, que l'utilisateur relit, corrige, exporte en PDF ou partage à son tuteur.

### Les fonctionnalités

| Domaine | Ce que fait l'application |
| --- | --- |
| Compte | Inscription, connexion, « se souvenir de moi », mot de passe oublié, changement de mot de passe, suppression du compte |
| Journal | Saisie, modification et suppression d'activités ; recherche et filtre par catégorie |
| Calendrier | Vue de la semaine heure par heure, repérage des journées non renseignées, création d'une activité en cliquant sur un créneau |
| Projets | Regroupement des activités par projet, avancement en pourcentage, statut en cours / terminé |
| Synthèses | Génération par jour, semaine, mois ou année ; texte modifiable ; statistiques par catégorie et par outil |
| Export | PDF généré dans le navigateur |
| Partage | Lien en lecture seule, valable 30 jours, que le tuteur ouvre sans compte |
| Profil | Formation, entreprise, poste, tuteur, rythme d'alternance, préférences de rappel |

---

## 2. Technologies

| Besoin | Choix | Raison |
| --- | --- | --- |
| Interface | Preact + Vite, TypeScript | Même modèle de composants que React pour un poids bien plus faible ; Vite donne un rechargement instantané en développement |
| Style | Tailwind CSS 4 | Reprend directement les couleurs et la typographie (Inter) de la maquette Figma |
| Navigation | preact-iso | Routeur léger, suffisant pour une application monopage |
| API | Routes REST en TypeScript (`api/`) | Couche intermédiaire entre l'interface et la base : validation des données et point d'entrée unique |
| Exécution de l'API | Fonction serverless Vercel | Pas de serveur à administrer, déployée en même temps que le site |
| Base de données | Supabase (PostgreSQL) | Base relationnelle hébergée, avec la Row Level Security pour isoler les données de chaque utilisateur |
| Comptes | Supabase Auth | Gestion des mots de passe, des sessions et des e-mails sans la réécrire |
| Synthèses | Calcul dans l'application (`src/lib/synthesis.ts`) | Aucun service extérieur, résultat immédiat et gratuit |
| Export PDF | jsPDF (`src/lib/pdf.ts`) | Génération côté navigateur, sans serveur |
| Icônes | lucide-preact | Jeu d'icônes cohérent avec la maquette |
| Hébergement | Vercel | Déploiement automatique à chaque push sur GitHub |

---

## 3. Architecture générale

L'application est découpée en trois couches. L'interface ne parle jamais directement aux tables : elle passe par l'API.

```mermaid
flowchart LR
    U[Navigateur<br/>interface Preact]
    A[API REST<br/>dossier api/<br/>fonction Vercel]
    AUTH[Supabase Auth<br/>comptes et sessions]
    DB[(Supabase<br/>PostgreSQL + RLS)]

    U -- "connexion, inscription,<br/>mot de passe" --> AUTH
    AUTH -- "jeton d'accès (JWT)" --> U
    U -- "fetch /api/... + jeton" --> A
    A -- "vérifie le jeton" --> AUTH
    A -- "requêtes SQL<br/>au nom de l'utilisateur" --> DB
```

### Rôle de chaque couche

| Couche | Rôle | Ce qu'elle ne fait pas |
| --- | --- | --- |
| Interface (`src/`) | Affichage, saisie, calcul des synthèses, export PDF | Elle n'interroge jamais les tables directement |
| API (`api/`) | Vérifie l'identité, valide les données reçues, traduit les erreurs, interroge la base | Elle ne stocke rien et ne détient aucun privilège particulier |
| Base (`supabase/`) | Stocke les données et applique les règles d'accès (RLS) | — |

### Pourquoi une API entre l'interface et Supabase

Supabase permet d'interroger la base directement depuis le navigateur. Memoa ajoute tout de même une API, pour quatre raisons :

- **Validation centralisée** : une donnée invalide est refusée avec un message clair avant d'atteindre la base (heure de fin avant l'heure de début, catégorie inconnue, texte trop long).
- **Contrat stable** : l'interface dépend de routes (`/api/activites`), pas de la structure des tables. On peut modifier la base sans toucher à l'interface.
- **Logique métier côté serveur** : l'enregistrement d'une activité avec ses outils demande plusieurs requêtes ; elles sont regroupées derrière une seule route.
- **Erreurs uniformes** : toutes les erreurs ont le même format JSON et un statut HTTP adapté.

### Double protection des données

La sécurité ne repose pas sur l'API seule :

1. **L'API** exige un jeton valide sur toutes les routes privées.
2. **La base** applique la Row Level Security : même avec un jeton valide, une requête ne voit que les lignes de son propriétaire.

L'API n'utilise que la clé **publique** de Supabase et transmet le jeton de l'utilisateur. Elle n'a donc pas plus de droits que lui : si une route était mal écrite, la base refuserait quand même l'accès aux données d'un autre compte.

---

## 4. Le logiciel (interface)

### 4.1 Pages et navigation

| Adresse | Page | Accès | Fichier |
| --- | --- | --- | --- |
| `/connexion` | Connexion | Public | `pages/Auth.tsx` |
| `/inscription` | Création de compte | Public | `pages/Auth.tsx` |
| `/reinitialisation` | Nouveau mot de passe | Lien reçu par e-mail, ou utilisateur connecté | `pages/Auth.tsx` |
| `/partage/:jeton` | Synthèse partagée au tuteur | Public, sans compte | `pages/Shared.tsx` |
| `/` | Tableau de bord | Connecté | `pages/Dashboard.tsx` |
| `/journal` | Journal de bord | Connecté | `pages/Journal.tsx` |
| `/calendrier` | Calendrier hebdomadaire | Connecté | `pages/Calendar.tsx` |
| `/projets` | Projets | Connecté | `pages/Projects.tsx` |
| `/syntheses` | Synthèses | Connecté | `pages/Syntheses.tsx` |
| `/parametres` | Profil et compte | Connecté | `pages/Settings.tsx` |

Les redirections sont gérées dans `src/app.tsx` : un visiteur non connecté est renvoyé vers `/connexion`, un utilisateur connecté qui ouvre `/connexion` est renvoyé vers le tableau de bord.

### 4.2 Ce que fait chaque écran

**Tableau de bord.** Quatre indicateurs sur la semaine en cours (nombre d'activités et durée totale, jours renseignés sur jours attendus, projets en cours, synthèses générées), les cinq activités les plus récentes et un aperçu de la semaine.

**Journal de bord.** Les activités sont groupées par jour, de la plus récente à la plus ancienne. Une barre de recherche et un filtre par catégorie permettent de retrouver une activité.

**Fenêtre « Nouvelle activité ».** Accessible depuis tous les écrans. Champs : titre, date, heure de début et de fin, catégorie, projet lié (facultatif), outils (suggestions + saisie libre), description. La même fenêtre sert à modifier et à supprimer.

**Calendrier.** Vue de la semaine heure par heure. Chaque activité est un bloc coloré selon sa catégorie. Un clic sur un créneau vide ouvre la fenêtre de saisie préremplie avec la date et l'heure, arrondie à la demi-heure. Les journées ouvrées passées sans activité sont signalées.

**Projets.** Chaque projet a un nom, une description, une catégorie, un avancement de 0 à 100 % et un statut. Recherche, tri et onglets en cours / terminés. Supprimer un projet ne supprime pas ses activités : elles sont simplement détachées.

**Synthèses.** Choix du type de période et navigation d'une période à l'autre. L'écran affiche le texte de la synthèse (modifiable), la répartition par catégorie et les outils les plus utilisés. Boutons : générer, enregistrer, exporter en PDF, partager.

**Paramètres.** Profil (identité, formation, entreprise, poste, tuteur, rythme), préférences de rappel, déconnexion, changement de mot de passe et suppression du compte (il faut taper `SUPPRIMER` pour confirmer).

### 4.3 Les catégories

Cinq catégories fixes, chacune avec sa couleur, utilisées pour les activités et les projets :

| Identifiant | Libellé |
| --- | --- |
| `developpement` | Développement |
| `reunion` | Réunion |
| `support` | Support |
| `documentation` | Documentation |
| `formation` | Formation |

### 4.4 Accès aux données : un contrat, deux implémentations

Tout le code de l'interface passe par un seul objet, `api`, dont le contrat est décrit dans `src/lib/api.ts` (interface TypeScript `Api`). Deux implémentations respectent ce contrat :

| Implémentation | Fichier | Quand | Où vont les données |
| --- | --- | --- | --- |
| En ligne | `supabaseApi.ts` | Les deux variables `VITE_SUPABASE_*` sont renseignées | Supabase, via l'API REST |
| Démo | `demoApi.ts` | Aucune configuration | `localStorage` du navigateur |

Le choix est fait une fois, au démarrage. Les pages ne savent pas quelle implémentation est active : c'est ce qui permet de tester l'application sans compte Supabase.

En mode en ligne, chaque appel de données suit le même chemin, dans la fonction `request` de `supabaseApi.ts` :

1. récupérer le jeton de la session en cours ;
2. appeler la route avec l'en-tête `Authorization: Bearer <jeton>` ;
3. convertir une réponse d'erreur en exception (`ApiError`) portant le statut et le message.

### 4.5 État partagé

`src/lib/store.tsx` fournit à toutes les pages un état commun (contexte Preact) : la session, le profil, les activités, les projets et les synthèses.

- Au démarrage, il lit la session puis écoute ses changements.
- À la connexion, il charge les quatre listes en parallèle.
- Après une création, une modification ou une suppression, il met à jour la liste en mémoire sans tout recharger.
- À la déconnexion, il vide les données.

Il pilote aussi l'ouverture des fenêtres « activité » et « projet », pour qu'elles soient accessibles depuis n'importe quel écran.

### 4.6 Génération des synthèses

La synthèse est calculée dans le navigateur, à partir des activités déjà chargées (`src/lib/synthesis.ts`). Aucun service extérieur ni intelligence artificielle n'intervient.

**Étape 1 — bornes de la période.**

| Type | Début | Fin |
| --- | --- | --- |
| Jour | Le jour choisi | Le même jour |
| Semaine | Lundi | Vendredi |
| Mois | 1er du mois | Dernier jour du mois |
| Année | 1er janvier | 31 décembre |

**Étape 2 — statistiques** (`calculerStats`). Sur les activités de la période :

- durée totale ;
- durée et part par catégorie ;
- durée par outil ;
- durée par projet ;
- jours ouvrés renseignés, jours attendus et jours manquants (les week-ends et les jours futurs ne comptent pas).

**Étape 3 — rédaction** (`redigerSynthese`). Un texte est construit en quatre parties :

1. **Résumé** : nombre d'activités, durée totale, catégorie principale avec sa part, projet principal, trois outils les plus utilisés.
2. **Réalisations principales** : les cinq activités les plus longues, avec leur durée et leur description.
3. **Répartition du temps** : une ligne par catégorie.
4. **Points à aborder avec le tuteur** : les journées non renseignées (sauf pour une synthèse annuelle).

Le texte obtenu reste modifiable avant d'être enregistré. Régénérer une synthèse déjà enregistrée met à jour la même ligne en base.

### 4.7 Export PDF

`src/lib/pdf.ts` génère le PDF dans le navigateur avec jsPDF, au format A4 : bandeau avec le titre et la période, auteur et entreprise, indicateurs, répartition par catégorie en barres colorées, texte de la synthèse et date de génération en pied de page.

### 4.8 Partage au tuteur

1. L'utilisateur clique sur « Partager » depuis une synthèse enregistrée.
2. L'API crée un jeton aléatoire de 32 caractères, valable 30 jours.
3. L'interface affiche le lien `https://<site>/partage/<jeton>` et propose de l'envoyer par e-mail (ouverture de la messagerie de l'utilisateur).
4. Le tuteur ouvre le lien, sans compte. La page ne reçoit que le strict nécessaire : auteur, entreprise, période, texte, date de génération.

Le tuteur ne voit ni les activités détaillées, ni les autres synthèses, ni l'adresse e-mail de l'étudiant.

### 4.9 Gestion des dates

Les dates sont manipulées comme des chaînes `AAAA-MM-JJ` et les heures comme `HH:MM` (`src/lib/dates.ts`). Ce choix évite les décalages de fuseau horaire qu'on rencontre en convertissant des dates en horodatages, et permet de comparer deux dates par simple comparaison de texte.

---

## 5. Authentification

L'authentification est la seule partie qui passe directement de l'interface à Supabase Auth, sans l'API. Supabase gère le stockage des mots de passe (hachés), l'émission et le renouvellement des jetons, et l'envoi des e-mails.

### Les parcours

| Parcours | Déroulé |
| --- | --- |
| Inscription | Formulaire (statut, prénom, nom, e-mail, mot de passe de 8 caractères minimum dont 1 chiffre). Le prénom, le nom et le statut sont transmis en métadonnées ; un déclencheur en base crée la ligne de profil. |
| Connexion | E-mail et mot de passe. Supabase renvoie un jeton d'accès (JWT) et un jeton de renouvellement. |
| Se souvenir de moi | Coché : la session est conservée dans `localStorage` (elle survit à la fermeture du navigateur). Décoché : dans `sessionStorage` (elle disparaît à la fermeture). |
| Mot de passe oublié | L'utilisateur indique son e-mail ; Supabase envoie un lien vers `/reinitialisation`. Ce lien ouvre une session temporaire qui permet de choisir un nouveau mot de passe. |
| Changement de mot de passe | Depuis les paramètres, même page `/reinitialisation`. |
| Lien expiré | Si le lien a déjà servi ou a expiré, la page l'explique et renvoie vers la connexion. |
| Suppression du compte | La route `DELETE /api/profil` supprime le compte ; toutes les données liées disparaissent par cascade. |

### Circulation du jeton

```mermaid
sequenceDiagram
    participant N as Navigateur
    participant S as Supabase Auth
    participant A as API Memoa
    participant B as PostgreSQL

    N->>S: e-mail + mot de passe
    S-->>N: jeton d'accès (JWT)
    N->>A: GET /api/activites<br/>Authorization: Bearer jeton
    A->>S: ce jeton est-il valide ?
    S-->>A: oui, utilisateur X
    A->>B: SELECT ... avec le jeton de X
    Note over B: la RLS ne renvoie que<br/>les lignes de X
    B-->>A: lignes
    A-->>N: 200 + JSON
```

---

## 6. L'API REST

### 6.1 Principe

L'API est une fonction serverless unique. `vercel.json` redirige toutes les adresses `/api/*` vers `api/index.ts`, qui confie la requête à un petit routeur écrit pour le projet (`api/_lib/http.ts`). Il n'y a pas de framework : le code repose sur les objets standards `Request` et `Response`.

| Fichier | Rôle |
| --- | --- |
| `api/index.ts` | Point d'entrée de la fonction Vercel |
| `api/_lib/app.ts` | Déclare les routes et attrape les erreurs |
| `api/_lib/http.ts` | Routeur par chemin, réponses JSON, classe d'erreur `HttpError`, lecture du corps |
| `api/_lib/supabase.ts` | Vérification du jeton, client Supabase par requête, traduction des erreurs de la base |
| `api/_lib/validation.ts` | Fonctions de validation des champs |
| `api/_lib/routes/*.ts` | Une famille de routes par fichier : profil, activités, projets, synthèses et partages |

Les fichiers du dossier `_lib` ne sont pas exposés comme routes : Vercel ignore les fichiers et dossiers commençant par `_`.

### 6.2 Déroulé d'une requête

1. **Routage** : le routeur cherche une route correspondant à la méthode et au chemin. Chemin inconnu → 404 ; chemin connu mais mauvaise méthode → 405.
2. **Authentification** : sur une route privée, l'API lit l'en-tête `Authorization`, puis demande à Supabase Auth si le jeton est valide. Sinon → 401.
3. **Validation** : le corps JSON est lu et chaque champ est vérifié. Donnée invalide → 400 avec un message précis.
4. **Requête** : l'API interroge PostgreSQL avec un client Supabase qui porte le jeton de l'utilisateur. La RLS s'applique.
5. **Réponse** : JSON avec le statut adapté — 200 pour une lecture ou une modification, 201 pour une création, 204 sans contenu pour une suppression.

### 6.3 Authentification des requêtes

Toutes les routes attendent l'en-tête suivant, sauf celles marquées « public » :

```
Authorization: Bearer <jeton d'accès Supabase>
```

### 6.4 Liste des routes

Toutes les routes sont préfixées par `/api`.

| Méthode | Route | Rôle | Succès |
| --- | --- | --- | --- |
| GET | `/health` | État de l'API (public) | 200 |
| GET | `/profil` | Profil de l'utilisateur connecté | 200 |
| PATCH | `/profil` | Modifie les champs envoyés du profil | 200 |
| DELETE | `/profil` | Supprime le compte et toutes ses données | 204 |
| GET | `/activites` | Liste des activités | 200 |
| POST | `/activites` | Crée une activité avec ses outils | 201 |
| GET | `/activites/:id` | Lit une activité | 200 |
| PUT | `/activites/:id` | Remplace une activité | 200 |
| DELETE | `/activites/:id` | Supprime une activité | 204 |
| GET | `/projets` | Liste des projets | 200 |
| POST | `/projets` | Crée un projet | 201 |
| GET | `/projets/:id` | Lit un projet | 200 |
| PUT | `/projets/:id` | Remplace un projet | 200 |
| DELETE | `/projets/:id` | Supprime un projet (ses activités sont conservées) | 204 |
| GET | `/syntheses` | Liste des synthèses | 200 |
| POST | `/syntheses` | Enregistre une synthèse | 201 |
| GET | `/syntheses/:id` | Lit une synthèse | 200 |
| PUT | `/syntheses/:id` | Remplace une synthèse | 200 |
| DELETE | `/syntheses/:id` | Supprime une synthèse et ses liens de partage | 204 |
| POST | `/syntheses/:id/partages` | Crée un lien de partage valable 30 jours | 201 |
| GET | `/partages/:jeton` | Lit une synthèse partagée (public) | 200 |

`GET /activites` accepte des filtres facultatifs dans l'adresse :

| Paramètre | Effet |
| --- | --- |
| `du=AAAA-MM-JJ` | Activités à partir de cette date |
| `au=AAAA-MM-JJ` | Activités jusqu'à cette date |
| `categorie=...` | Une seule catégorie |
| `projet_id=...` | Un seul projet |

### 6.5 Exemples

**Créer une activité**

```http
POST /api/activites
Authorization: Bearer <jeton>
Content-Type: application/json

{
  "date": "2026-12-01",
  "titre": "Intégration de la page d'accueil",
  "description": "Mise en page responsive à partir de la maquette.",
  "heure_debut": "09:00",
  "heure_fin": "12:00",
  "categorie": "developpement",
  "projet_id": null,
  "outils": ["VS Code", "Git", "Figma"]
}
```

Réponse `201 Created` :

```json
{
  "id": "22222222-2222-4222-8222-222222222222",
  "user_id": "11111111-1111-4111-8111-111111111111",
  "projet_id": null,
  "date": "2026-12-01",
  "titre": "Intégration de la page d'accueil",
  "description": "Mise en page responsive à partir de la maquette.",
  "heure_debut": "09:00",
  "heure_fin": "12:00",
  "categorie": "developpement",
  "outils": ["VS Code", "Git", "Figma"]
}
```

**Donnée refusée**

```http
POST /api/activites
{ "date": "2026-12-01", "titre": "Test", "heure_debut": "11:00", "heure_fin": "10:30", "categorie": "developpement" }
```

Réponse `400 Bad Request` :

```json
{ "error": { "code": "donnees_invalides", "message": "L'heure de fin doit être après l'heure de début." } }
```

**Vérifier que l'API tourne**

```bash
curl https://memoa-rho.vercel.app/api/health
# {"status":"ok","supabase":true}
```

`supabase: true` signifie que l'API a bien trouvé ses variables d'environnement.

### 6.6 Règles de validation

| Ressource | Champ | Règle |
| --- | --- | --- |
| Activité | `titre` | Obligatoire, 200 caractères maximum |
| | `description` | 5 000 caractères maximum |
| | `date` | Format `AAAA-MM-JJ` |
| | `heure_debut`, `heure_fin` | Format `HH:MM`, la fin doit être après le début |
| | `categorie` | Une des cinq catégories |
| | `projet_id` | Identifiant valide ou `null` |
| | `outils` | Liste de 30 noms maximum, 60 caractères chacun ; doublons et valeurs vides retirés |
| Projet | `nom` | Obligatoire, 200 caractères maximum |
| | `description` | 5 000 caractères maximum |
| | `categorie` | Une des cinq catégories |
| | `avancement` | Entier de 0 à 100 |
| | `statut` | `en_cours` ou `termine` |
| Synthèse | `type_periode` | `jour`, `semaine`, `mois` ou `annee` |
| | `date_debut`, `date_fin` | Format `AAAA-MM-JJ`, la fin ne peut pas précéder le début |
| | `contenu` | 100 000 caractères maximum |
| Profil | `prenom`, `nom`, `formation`, `entreprise`, `poste`, `tuteur`, `rythme` | Texte de 200 caractères maximum |
| | `statut` | `alternant` ou `stagiaire` |
| | `tuteur_email` | Vide ou adresse e-mail valide |
| | `rappel_quotidien`, `rappel_synthese` | Booléen |
| Partage | `email_destinataire` | Vide ou adresse e-mail valide |

Sur le profil, les champs `id` et `email` ne sont jamais modifiables, même s'ils sont envoyés.

### 6.7 Format des erreurs

Toutes les erreurs ont la même forme :

```json
{ "error": { "code": "introuvable", "message": "Ressource introuvable." } }
```

| Statut | Code | Signification |
| --- | --- | --- |
| 400 | `json_invalide` | Le corps de la requête n'est pas du JSON valide |
| 400 | `donnees_invalides` | Un champ ne respecte pas les règles de validation |
| 401 | `non_authentifie` | En-tête `Authorization` absent |
| 401 | `session_invalide` | Jeton invalide ou expiré |
| 403 | `interdit` | Action refusée par la base |
| 404 | `introuvable` | La ressource n'existe pas, ou appartient à un autre utilisateur |
| 404 | `route_inconnue` | Aucune route à cette adresse |
| 405 | `methode_non_autorisee` | La route existe, mais pas avec cette méthode |
| 409 | `conflit` | La ressource existe déjà |
| 500 | `erreur_base` | Erreur inattendue de la base |
| 500 | `erreur_interne` | Erreur inattendue de l'API |
| 503 | `api_non_configuree` | Variables d'environnement Supabase absentes |

Une ressource qui appartient à un autre utilisateur renvoie 404 et non 403 : l'API ne révèle pas son existence.

### 6.8 En local et en production

| | En local | En production |
| --- | --- | --- |
| Qui exécute l'API | Une extension Vite écrite dans `vite.config.ts` | Vercel, en fonction serverless |
| Commande | `npm run dev` | Déploiement automatique |
| Adresse | `http://localhost:5173/api/...` | `https://memoa-rho.vercel.app/api/...` |

En local, l'extension Vite intercepte les requêtes `/api/*` et appelle le même code que celui déployé sur Vercel. Il n'y a donc qu'une seule commande à lancer et aucune différence de comportement entre les deux environnements.

---

## 7. La base de données Supabase

### 7.1 Modèle de données

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILS : "a un"
    AUTH_USERS ||--o{ PROJETS : "possede"
    AUTH_USERS ||--o{ ACTIVITES : "saisit"
    AUTH_USERS ||--o{ OUTILS : "utilise"
    AUTH_USERS ||--o{ SYNTHESES : "genere"
    PROJETS |o--o{ ACTIVITES : "regroupe"
    ACTIVITES ||--o{ ACTIVITE_OUTIL : "utilise"
    OUTILS ||--o{ ACTIVITE_OUTIL : "sert dans"
    SYNTHESES ||--o{ PARTAGES : "partagee par"
```

`auth.users` est la table des comptes, gérée par Supabase Auth. Les sept autres tables appartiennent au projet. Les diagrammes complets (cas d'utilisation, séquence, modèle de données) sont dans le dossier `diagrammes/` au format draw.io.

### 7.2 Les tables

**`profils`** — une ligne par compte.

| Colonne | Type | Remarque |
| --- | --- | --- |
| `id` | uuid | Clé primaire, référence `auth.users` |
| `email` | text | |
| `prenom`, `nom` | text | |
| `statut` | text | `alternant` ou `stagiaire` |
| `formation`, `entreprise`, `poste` | text | |
| `tuteur`, `tuteur_email` | text | |
| `rythme` | text | Rythme d'alternance |
| `rappel_quotidien`, `rappel_synthese` | boolean | Vrai par défaut |

**`projets`**

| Colonne | Type | Remarque |
| --- | --- | --- |
| `id` | uuid | Clé primaire |
| `user_id` | uuid | Propriétaire |
| `nom`, `description` | text | |
| `categorie` | text | |
| `avancement` | int | Entre 0 et 100 |
| `statut` | text | `en_cours` ou `termine` |
| `modifie_le` | timestamptz | |

**`activites`**

| Colonne | Type | Remarque |
| --- | --- | --- |
| `id` | uuid | Clé primaire |
| `user_id` | uuid | Propriétaire |
| `projet_id` | uuid | Facultatif ; repasse à `null` si le projet est supprimé |
| `date` | date | |
| `titre`, `description` | text | |
| `heure_debut`, `heure_fin` | time | Contrainte : la fin est après le début |
| `categorie` | text | |

Un index sur (`user_id`, `date`) accélère la lecture du journal.

**`outils`** — les outils saisis par un utilisateur. Le couple (`user_id`, `nom`) est unique : un même nom n'est stocké qu'une fois par utilisateur.

**`activite_outil`** — table de liaison entre activités et outils (relation plusieurs à plusieurs). Clé primaire composée de `activite_id` et `outil_id`.

**`syntheses`**

| Colonne | Type | Remarque |
| --- | --- | --- |
| `id` | uuid | Clé primaire |
| `user_id` | uuid | Propriétaire |
| `type_periode` | text | `jour`, `semaine`, `mois` ou `annee` |
| `date_debut`, `date_fin` | date | |
| `contenu` | text | Texte de la synthèse |
| `genere_le` | timestamptz | |

**`partages`** — les liens en lecture seule.

| Colonne | Type | Remarque |
| --- | --- | --- |
| `id` | uuid | Clé primaire |
| `synthese_id` | uuid | Synthèse partagée |
| `jeton` | text | Unique, présent dans le lien |
| `email_destinataire` | text | |
| `envoye_le` | timestamptz | |
| `expire_le` | timestamptz | 30 jours après la création |

### 7.3 Suppressions en cascade

| Si on supprime… | …alors |
| --- | --- |
| Un compte | Son profil, ses projets, activités, outils et synthèses sont supprimés |
| Un projet | Ses activités sont conservées, leur `projet_id` repasse à `null` |
| Une activité | Ses liens avec les outils sont supprimés |
| Une synthèse | Ses liens de partage sont supprimés |

### 7.4 Row Level Security

La Row Level Security (RLS) est activée sur les sept tables. Une politique par table décide, ligne par ligne, ce qu'un utilisateur peut lire et modifier. `auth.uid()` désigne l'utilisateur porteur du jeton.

| Table | Règle |
| --- | --- |
| `profils` | `id = auth.uid()` |
| `projets` | `user_id = auth.uid()` |
| `activites` | `user_id = auth.uid()`, et le projet lié doit appartenir au même utilisateur |
| `outils` | `user_id = auth.uid()` |
| `activite_outil` | L'activité et l'outil liés doivent tous deux appartenir à l'utilisateur |
| `syntheses` | `user_id = auth.uid()` |
| `partages` | La synthèse liée doit appartenir à l'utilisateur |

Un visiteur anonyme ne voit aucune ligne dans aucune table.

### 7.5 Fonctions et déclencheur

| Nom | Type | Rôle |
| --- | --- | --- |
| `creer_profil()` | Déclencheur sur `auth.users` | À chaque inscription, crée la ligne de profil à partir du prénom, du nom et du statut saisis |
| `lire_partage(p_jeton)` | Fonction | Renvoie la synthèse liée à un jeton, uniquement s'il n'a pas expiré. Accessible sans compte |
| `supprimer_mon_compte()` | Fonction | Supprime le compte de l'utilisateur connecté. Réservée aux utilisateurs connectés |

Ces trois fonctions sont déclarées `security definer` : elles s'exécutent avec des droits élevés, ce qui est nécessaire pour écrire dans `auth.users` ou pour lire une synthèse sans être connecté. En contrepartie, chacune est volontairement très limitée : `lire_partage` ne renvoie que sept colonnes et exige un jeton valide, `supprimer_mon_compte` ne peut supprimer que le compte de l'appelant.

### 7.6 Fichiers du dossier `supabase/`

| Fichier | Rôle |
| --- | --- |
| `migrations/20261202000000_schema_table_creation.sql` | Schéma complet : tables, contraintes, RLS, fonctions |
| `seed.sql` | Données d'exemple, appliquées uniquement à un Supabase local |
| `config.toml` | Configuration de la CLI Supabase |

Le schéma est versionné sous forme de **migrations** : des fichiers SQL horodatés, appliqués dans l'ordre. Toute évolution de la base passe par un nouveau fichier, ce qui garde une trace de chaque changement. Le nom doit commencer par un horodatage, sinon la CLI ignore le fichier.

---

## 8. Installation et lancement

### Prérequis

Node.js 20 ou plus récent.

### Lancer le projet

```bash
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:5173, et l'API sur http://localhost:5173/api.

### Mode démo

Sans configuration, Memoa démarre en **mode démo** : les données sont enregistrées dans le navigateur (`localStorage`) et rien n'est envoyé à un serveur. Sur la page de connexion, le bouton « Essayer avec des données de démo » crée un compte d'exemple avec des activités et des projets.

Ce bouton n'apparaît qu'en mode démo : sa présence indique que les variables Supabase ne sont pas prises en compte.

### Variables d'environnement

Copier `.env.example` en `.env`. Le fichier `.env` n'est pas versionné.

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Pour le mode en ligne | Adresse du projet Supabase |
| `VITE_SUPABASE_ANON_KEY` | Pour le mode en ligne | Clé publique du projet (`anon` ou `publishable`) |
| `VITE_API_URL` | Non | Adresse de l'API si elle est servie ailleurs (défaut : `/api`) |

Les deux premières sont lues à la fois par l'interface et par l'API. L'API accepte aussi les noms `SUPABASE_URL` et `SUPABASE_ANON_KEY`.

La clé publique peut figurer dans le code envoyé au navigateur : c'est son usage prévu, la protection des données repose sur la RLS. La clé `service_role` (ou `secret`), elle, ne doit jamais être utilisée dans ce projet.

Les variables préfixées par `VITE_` sont intégrées au code **au moment du build**. Après les avoir modifiées, il faut relancer le serveur de développement ou redéployer.

### Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Lance l'interface et l'API en local |
| `npm run build` | Vérifie les types puis construit le site dans `dist/` |
| `npm run typecheck` | Vérifie les types de l'interface et de l'API |
| `npm test` | Lance les tests automatisés (Vitest) |
| `npm run test:watch` | Relance les tests à chaque modification |
| `npm run preview` | Sert le site construit (sans l'API) |
| `npm run db:push` | Applique les migrations au projet Supabase lié |
| `npm run db:start` / `db:stop` | Démarre / arrête un Supabase local (Docker requis) |
| `npm run db:reset` | Rejoue les migrations et le seed en local |

---

## 9. Mise en place de Supabase

### Projet en ligne

1. Créer un projet sur https://supabase.com (offre gratuite).
2. Appliquer le schéma, au choix :
   - **avec la CLI** : `npx supabase login`, `npx supabase link --project-ref <ref du projet>`, puis `npm run db:push` ;
   - **avec GitHub** : dans Supabase > Project Settings > Integrations > GitHub, relier ce dépôt (dossier `supabase`) : les migrations sont appliquées à chaque push ;
   - **à la main** : coller dans **SQL Editor** le contenu de chaque fichier de `supabase/migrations/`, dans l'ordre des noms.
3. Renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans `.env` (Project Settings > API Keys).
4. Dans Authentication > URL Configuration, mettre l'adresse du site en **Site URL** et ajouter `https://<site>/**` et `http://localhost:5173/**` aux **Redirect URLs**. Sans cela, les liens de confirmation et de réinitialisation renvoient vers la mauvaise adresse.
5. Relancer `npm run dev`.

### Réglages d'e-mail

Supabase envoie deux types d'e-mails : la confirmation d'inscription et la réinitialisation du mot de passe. Le service d'envoi fourni par défaut est limité :

- 2 e-mails par heure ;
- uniquement vers les adresses des membres de l'organisation Supabase.

Deux réglages possibles :

| Besoin | Réglage |
| --- | --- |
| Développer et tester sans dépendre des e-mails | Authentication > Sign In / Providers > Email : désactiver **Confirm email**. L'inscription connecte alors directement. |
| Envoyer des e-mails à n'importe quel utilisateur | Authentication > SMTP Settings : brancher un service d'envoi (Resend, Brevo…). |

Un compte peut aussi être créé sans e-mail depuis Authentication > Users > **Add user**, avec l'option **Auto Confirm User**.

### Supabase en local (facultatif, Docker requis)

```bash
npm run db:start   # démarre PostgreSQL, Auth et l'API Supabase en local
npm run db:reset   # rejoue les migrations puis supabase/seed.sql
```

`db:start` affiche l'URL et la clé `anon` à copier dans `.env`. Le seed crée un compte d'exemple : `demo@memoa.local` / `memoa1234`.

---

## 10. Déploiement sur Vercel

1. Pousser le dépôt sur GitHub.
2. Importer le dépôt dans Vercel. Le préréglage Vite est détecté automatiquement. Le nom du projet doit être en minuscules.
3. Ajouter `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans Settings > Environment Variables, pour les environnements Production et Preview.
4. Déployer.
5. Déclarer l'adresse Vercel dans Supabase > Authentication > URL Configuration (voir section 9).

Chaque push sur la branche `main` redéploie le site et l'API.

### Ce que fait `vercel.json`

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

- La première règle envoie toutes les adresses `/api/...` vers la fonction serverless, qui fait ensuite son propre routage.
- La seconde renvoie toutes les autres adresses vers `index.html` : c'est ce qui permet d'ouvrir directement `/journal` ou `/partage/<jeton>` dans une application monopage.

### Vérifier le déploiement

| Vérification | Résultat attendu |
| --- | --- |
| Ouvrir `https://<site>/api/health` | `{"status":"ok","supabase":true}` |
| Ouvrir la page de connexion | Le bouton « Essayer avec des données de démo » est absent |

---

## 11. Vérifications réalisées

### Tests automatisés

```bash
npm test
```

**20 tests, tous réussis**, écrits avec Vitest dans le dossier `tests/` :

| Fichier | Tests | Ce qui est testé |
| --- | --- | --- |
| `tests/dates.test.ts` | 4 | Durées, affichage des durées, début de semaine, fin de mois |
| `tests/synthese.test.ts` | 6 | Bornes d'une semaine, total d'heures, catégorie principale, jour manquant, texte de la synthèse |
| `tests/validation.test.ts` | 5 | Refus d'un titre vide, d'une date, d'une heure ou d'une catégorie invalide ; outils en double |
| `tests/api.test.ts` | 5 | `/health`, route inconnue (404), mauvaise méthode (405), sans connexion (401), heures inversées (400) |

La liste des 20 tests et ce qui n'est pas couvert sont dans [docs/tests.md](docs/tests.md).

### Vérifications manuelles

Les points qui dépendent des services réels ont été vérifiés à la main.

| Élément | Vérification | Résultat |
| --- | --- | --- |
| Typage | `npm run typecheck` sur l'interface et l'API | Aucune erreur |
| Build | `npm run build` | Réussi |
| Routes de l'API | Appels contre un faux serveur Supabase local qui enregistre les requêtes reçues | Statuts 200, 201, 204, 400, 401, 404 et 405 conformes ; les requêtes partent avec le jeton de l'utilisateur |
| Validation | Envoi de données invalides (heures inversées, catégorie inconnue, JSON cassé, date mal formée) | Refus en 400 avec le bon message |
| Champs protégés | `PATCH /profil` avec `id` et `email` | Les deux champs sont ignorés |
| Schéma SQL | Exécution de la migration sur un PostgreSQL embarqué (PGlite) | Migration appliquée sans erreur, profil créé par le déclencheur |
| Base en ligne | Lecture des sept tables avec la clé publique | Tables présentes, aucune ligne visible sans être connecté |
| API déployée | Appels sur le site Vercel : `/health`, routes sans jeton, jeton invalide, route inconnue, mauvaise méthode, lien de partage inconnu | Conformes |
| Pages du site | Ouverture directe de `/`, `/journal`, `/partage/<jeton>` sur Vercel | Pages servies |

Reste à vérifier de bout en bout sur la base en ligne : les routes privées (création d'activité, de projet, de synthèse, de partage) avec un vrai compte, et le parcours complet de réinitialisation du mot de passe par e-mail.

---

## 12. Structure du projet

```
src/
  main.tsx              point d'entrée de l'interface
  app.tsx               pages et redirections (connexion obligatoire)
  index.css             couleurs, typographie et composants de style (Tailwind)
  lib/
    api.ts              contrat d'accès aux données (en ligne ou démo)
    supabaseApi.ts      implémentation en ligne : Supabase Auth + appels à l'API
    demoApi.ts          implémentation démo (localStorage)
    store.tsx           état partagé de l'application
    types.ts            types du modèle de données
    synthesis.ts        calcul et rédaction des synthèses
    pdf.ts              export PDF
    dates.ts            manipulation et affichage des dates
    categories.ts       catégories, couleurs et outils suggérés
  components/
    Layout.tsx          barre latérale et en-tête
    ActivityModal.tsx   fenêtre de saisie d'une activité
    ProjectModal.tsx    fenêtre de saisie d'un projet
    ActivityRow.tsx     ligne d'activité
    ui.tsx              composants réutilisables (boutons, champs, cartes…)
  pages/                Connexion, Inscription, Réinitialisation du mot de passe,
                        Tableau de bord, Journal, Calendrier, Projets,
                        Synthèses, Paramètres, Partage
api/
  index.ts              point d'entrée (fonction serverless Vercel)
  _lib/
    app.ts              liste des routes
    http.ts             routeur, réponses et erreurs JSON
    supabase.ts         vérification du jeton, client Supabase par requête
    validation.ts       validation des données reçues
    routes/             profil, activités, projets, synthèses et partages
supabase/
  config.toml           configuration de la CLI Supabase
  migrations/           schéma de la base
  seed.sql              données d'exemple pour le Supabase local
tests/                  20 tests Vitest (dates, synthèses, validation, API)
docs/
  architecture.md       C4 niveaux 1 et 2, couches, déploiement
  couche-metier.md      modèle métier, synthèses, contrat Api
  tests.md              liste et résultats des 20 tests
  tracabilite.md        besoins → conception → réalisation → résultats
  adr/                  décisions d'architecture
rendu/                  rapport Word et traces d'utilisation de l'IA
diagrammes/             cas d'utilisation, séquence, modèle de données, C4 (draw.io)
public/                 logo
vercel.json             redirections du site et de l'API
vite.config.ts          configuration de Vite et exécution de l'API en local
vitest.config.ts        configuration des tests
tsconfig.json           configuration TypeScript de l'interface
tsconfig.api.json       configuration TypeScript de l'API
```

---

## 13. User stories couvertes

| N° | Fonction | Où |
| --- | --- | --- |
| US01, US02 | Inscription, connexion, se souvenir de moi, mot de passe oublié | `pages/Auth.tsx` |
| US03, US04, US05, US06 | Saisie, horaires, outils, catégorie, modification, suppression | `components/ActivityModal.tsx` |
| US07 | Filtre par catégorie et recherche | `pages/Journal.tsx` |
| US08 | Vue de la semaine heure par heure | `pages/Calendar.tsx` |
| US09, US10, US11 | Génération par période, relecture, export PDF | `pages/Syntheses.tsx` |
| US12 | Projets | `pages/Projects.tsx` |
| US13 | Lien de partage pour le tuteur | `pages/Shared.tsx` |
| US14 | Profil et suppression du compte | `pages/Settings.tsx` |

---

## 14. Limites connues et pistes d'amélioration

| Limite | Piste |
| --- | --- |
| Les rappels (quotidien, synthèse prête) sont enregistrés dans le profil, mais aucun e-mail n'est envoyé | Tâche planifiée côté Supabase (pg_cron + fonction Edge) |
| Le partage ouvre la messagerie de l'utilisateur avec le lien ; l'envoi n'est pas automatique | Envoi par l'API via un service d'e-mail |
| Les e-mails de confirmation et de réinitialisation dépendent du service par défaut de Supabase, très limité | Brancher un SMTP (Resend, Brevo) |
| L'enregistrement d'une activité avec ses outils se fait en plusieurs requêtes, sans transaction | Regrouper l'opération dans une fonction SQL |
| Toutes les activités sont chargées à la connexion | Charger par période avec les filtres `du` / `au` déjà disponibles dans l'API |
| Les tests automatisés simulent Supabase : la RLS et le parcours complet en ligne ne sont vérifiés qu'à la main | Tests SQL (pgTAP) sur un Supabase local, tests de bout en bout (Playwright) |
| En mode démo, un lien de partage ne s'ouvre que dans le navigateur qui l'a créé | Limite assumée du mode démo |
| Connexion par e-mail et mot de passe uniquement | Ajouter un fournisseur externe (Google) dans Supabase Auth |

---

## 15. Dépannage

Problèmes rencontrés pendant la mise en ligne, et leur cause.

| Symptôme | Cause | Solution |
| --- | --- | --- |
| Le site en ligne affiche « Essayer avec des données de démo » et « La réinitialisation par e-mail nécessite Supabase » | Le site tourne en mode démo : une variable `VITE_SUPABASE_*` est absente ou mal orthographiée dans Vercel | Corriger le nom dans Settings > Environment Variables, puis **redéployer** |
| `/api/health` répond `supabase: true` mais le site reste en mode démo | L'API accepte aussi les noms sans préfixe `VITE_`, l'interface non | Même correction que ci-dessus |
| Impossible de renommer une variable dans Vercel | Les variables marquées « sensibles » ne sont pas renommables | La supprimer et la recréer |
| Aucun e-mail de confirmation ou de réinitialisation reçu | Service d'envoi par défaut : 2 e-mails par heure, adresses de l'organisation uniquement. Le message « e-mail envoyé » s'affiche même si le compte n'existe pas | Désactiver **Confirm email**, ou brancher un SMTP |
| `email rate limit exceeded` à l'inscription | Le quota de 2 e-mails par heure est atteint | Désactiver **Confirm email**, ou créer le compte depuis Authentication > Users > Add user |
| Connexion refusée alors que le mot de passe est bon | Le compte existe mais son adresse n'est pas confirmée | Confirmer le compte, ou désactiver **Confirm email** et recréer le compte |
| Le lien reçu par e-mail renvoie vers `localhost:3000` | **Site URL** non renseignée dans Supabase | Authentication > URL Configuration |
| Un fichier de migration n'est pas appliqué par `npm run db:push` | Son nom ne commence pas par un horodatage | Le renommer en `AAAAMMJJHHMMSS_nom.sql` |
