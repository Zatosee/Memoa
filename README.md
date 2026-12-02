# Memoa

Journal de bord pour alternants et stagiaires : on note ses missions chaque jour, Memoa génère les synthèses (jour, semaine, mois, année), les exporte en PDF et les partage au tuteur par un lien en lecture seule.

Projet personnel – Développement logiciel – Steve Saissac.

## Technologies

| Besoin | Choix |
| --- | --- |
| Interface | Preact + Vite, TypeScript |
| Style | Tailwind CSS (couleurs et typographie Inter de la maquette Figma) |
| API | Routes REST en TypeScript (`api/`), exécutées en fonction serverless Vercel |
| Base de données | Supabase (PostgreSQL) avec Row Level Security |
| Comptes | Supabase Auth (e-mail / mot de passe) |
| Synthèses | Calculées dans l'application (`src/lib/synthesis.ts`) |
| Export PDF | jsPDF, dans le navigateur (`src/lib/pdf.ts`) |
| Hébergement | Vercel (`vercel.json`) |

## Lancer le projet

```bash
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:5173.

Sans configuration, Memoa démarre en **mode démo** : les données sont enregistrées dans le navigateur. Sur la page de connexion, le bouton « Essayer avec des données de démo » crée un compte d'exemple (Steve Saissac) avec des activités et des projets.

## Architecture

```
Navigateur (Preact)
   │  connexion / inscription ──────────────► Supabase Auth
   │  données : fetch /api/... + jeton
   ▼
API REST (api/)  ── valide les entrées, transmet le jeton ──► Supabase (PostgreSQL + RLS)
```

- L'interface ne parle jamais directement aux tables : elle appelle l'API.
- L'API ne détient aucun privilège : elle utilise la clé publique et le jeton de l'utilisateur, donc la Row Level Security reste la garantie que chacun ne voit que ses données.
- Seule l'authentification (session, mot de passe oublié) passe directement par Supabase Auth.

## API

Toutes les routes sont préfixées par `/api` et attendent l'en-tête `Authorization: Bearer <jeton Supabase>`, sauf celles marquées « public ».

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/health` | État de l'API (public) |
| GET | `/profil` | Profil de l'utilisateur connecté |
| PATCH | `/profil` | Modifie le profil |
| DELETE | `/profil` | Supprime le compte et ses données |
| GET | `/activites` | Liste, filtres `?du=&au=&categorie=&projet_id=` |
| POST | `/activites` | Crée une activité (avec ses outils) |
| GET, PUT, DELETE | `/activites/:id` | Lit, remplace, supprime une activité |
| GET | `/projets` | Liste des projets |
| POST | `/projets` | Crée un projet |
| GET, PUT, DELETE | `/projets/:id` | Lit, remplace, supprime un projet |
| GET | `/syntheses` | Liste des synthèses |
| POST | `/syntheses` | Enregistre une synthèse |
| GET, PUT, DELETE | `/syntheses/:id` | Lit, remplace, supprime une synthèse |
| POST | `/syntheses/:id/partages` | Crée un lien de partage (30 jours) |
| GET | `/partages/:jeton` | Lit une synthèse partagée (public) |

Les erreurs ont toujours la même forme : `{ "error": { "code": "donnees_invalides", "message": "..." } }` avec le statut HTTP adapté (400, 401, 404, 405, 409, 500).

En local, `npm run dev` sert l'API en même temps que l'interface (extension Vite dans `vite.config.ts`). Exemple :

```bash
curl http://localhost:5173/api/health
```

## Brancher Supabase

Le schéma de la base est versionné dans `supabase/migrations/`.

### Projet en ligne

1. Créer un projet sur https://supabase.com (offre gratuite).
2. Appliquer le schéma, au choix :
   - **avec la CLI** : `npx supabase login`, `npx supabase link --project-ref <ref du projet>`, puis `npm run db:push` ;
   - **avec GitHub** : dans Supabase > Project Settings > Integrations > GitHub, relier ce dépôt (dossier `supabase`) : les migrations sont appliquées à chaque push ;
   - **à la main** : coller dans **SQL Editor** le contenu de chaque fichier de `supabase/migrations/`, dans l'ordre des noms.
3. Copier `.env.example` en `.env` et renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (Project Settings > API).
4. Dans Authentication > URL Configuration, mettre l'adresse du site en **Site URL** et ajouter `https://<site>/**` et `http://localhost:5173/**` aux **Redirect URLs** (liens de confirmation et de réinitialisation du mot de passe).
5. Relancer `npm run dev`.

### Supabase en local (optionnel, nécessite Docker)

```bash
npm run db:start   # démarre PostgreSQL, Auth et l'API Supabase en local
npm run db:reset   # rejoue les migrations puis supabase/seed.sql
```

`db:start` affiche l'URL et la clé `anon` à copier dans `.env`. Le seed crée un compte d'exemple : `demo@memoa.local` / `memoa1234`.

## Déployer sur Vercel

1. Pousser le dépôt sur GitHub.
2. Importer le dépôt dans Vercel (préréglage Vite détecté automatiquement). Le dossier `api/` est déployé comme fonction serverless ; `vercel.json` lui envoie toutes les requêtes `/api/*`.
3. Ajouter les deux variables `VITE_SUPABASE_*` dans les réglages du projet Vercel (elles sont lues par l'interface et par l'API).
4. Dans Supabase > Authentication > URL Configuration, ajouter l'adresse Vercel.

Chaque push sur GitHub redéploie le site et l'API.

## Structure

```
src/
  app.tsx               pages et redirections (connexion obligatoire)
  lib/
    api.ts              contrat d'accès aux données (en ligne ou démo)
    supabaseApi.ts      implémentation en ligne : Supabase Auth + appels à l'API
    demoApi.ts          implémentation démo (localStorage)
    synthesis.ts        calcul et rédaction des synthèses
    pdf.ts              export PDF
    store.tsx           état partagé de l'application
  components/           barre latérale, en-tête, fenêtres de saisie, composants
  pages/                Connexion, Inscription, Réinitialisation du mot de passe,
                        Tableau de bord, Journal,
                        Calendrier, Projets, Synthèses, Paramètres, Partage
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
  migrations/           schéma de la base (modèle de données du rapport)
  seed.sql              données d'exemple pour le Supabase local
```

## User stories couvertes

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

## Limites connues

- Les rappels (quotidien, synthèse prête) sont enregistrés dans le profil, mais aucun e-mail n'est envoyé : il faudrait une tâche planifiée côté Supabase.
- Le partage ouvre la messagerie de l'utilisateur avec le lien ; l'envoi automatique d'e-mails n'est pas branché.
- En mode démo, un lien de partage ne s'ouvre que dans le navigateur qui l'a créé.
