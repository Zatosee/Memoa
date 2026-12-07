# Architecture de Memoa

Ce document décrit l'architecture du logiciel avec le modèle **C4** (niveaux 1 et 2), puis le découpage en couches et le déploiement.

Les mêmes diagrammes existent au format draw.io, modifiables :

- `diagrammes/memoa-c4.drawio` : les deux niveaux C4 seuls ;
- `diagrammes/memoa-diagrammes.drawio` : tous les diagrammes du projet, dont les pages « C4 niveau 1 - Contexte » et « C4 niveau 2 - Conteneurs ».

Les choix qui ont conduit à cette architecture sont justifiés dans les [ADR](adr/README.md).

---

## 1. C4 niveau 1 : contexte

Qui utilise Memoa, et avec quels systèmes extérieurs Memoa communique-t-il ?

```mermaid
flowchart TB
    alt["👤 <b>Alternant ou stagiaire</b><br/><i>[Personne]</i><br/>Saisit ses activités, génère,<br/>exporte et partage ses synthèses"]
    tut["👤 <b>Tuteur en entreprise</b><br/><i>[Personne]</i><br/>Lit une synthèse partagée,<br/>sans compte"]

    memoa["<b>Memoa</b><br/><i>[Système logiciel]</i><br/>Journal de bord : saisie des missions,<br/>calendrier, projets, synthèses,<br/>export PDF et partage"]

    supa["<b>Supabase</b><br/><i>[Système externe]</i><br/>Authentification et<br/>base PostgreSQL hébergée"]
    vercel["<b>Vercel</b><br/><i>[Système externe]</i><br/>Héberge l'interface<br/>et exécute l'API"]
    mail["<b>Messagerie e-mail</b><br/><i>[Système externe]</i><br/>Envoi du lien au tuteur,<br/>e-mails de Supabase Auth"]

    alt -- "Saisit ses activités,<br/>génère ses synthèses [HTTPS]" --> memoa
    tut -- "Ouvre le lien de partage<br/>(lecture seule) [HTTPS]" --> memoa
    memoa -- "Authentifie, lit et écrit<br/>[HTTPS + JWT]" --> supa
    vercel -- "Héberge et exécute" --> memoa
    memoa -- "Prépare l'e-mail<br/>avec le lien [mailto]" --> mail
    mail -- "Transmet le lien" --> tut

    classDef person fill:#08427B,color:#fff,stroke:#073B6F
    classDef system fill:#1168BD,color:#fff,stroke:#0B4884
    classDef ext fill:#8C8496,color:#fff,stroke:#736782
    class alt,tut person
    class memoa system
    class supa,vercel,mail ext
```

| Élément | Type | Rôle |
| --- | --- | --- |
| Alternant ou stagiaire | Personne | Utilisateur principal, avec un compte. Correspond aux personas Steve, Alexis et Marcelin. |
| Tuteur en entreprise | Personne | Lecteur sans compte (persona Sophie Bernard). Un seul cas d'utilisation : lire une synthèse partagée. |
| Memoa | Système étudié | Application web développée dans ce projet. |
| Supabase | Système externe | Fournit les comptes (Supabase Auth) et la base PostgreSQL. |
| Vercel | Système externe | Hébergement de l'interface et exécution de l'API. Déploiement automatique à chaque push. |
| Messagerie e-mail | Système externe | Messagerie de l'utilisateur pour envoyer le lien, et service d'e-mail de Supabase pour la confirmation et la réinitialisation. |

---

## 2. C4 niveau 2 : conteneurs

De quoi Memoa est-il fait, et comment ces blocs communiquent-ils ?

```mermaid
flowchart LR
    alt["👤 <b>Alternant ou stagiaire</b>"]
    tut["👤 <b>Tuteur</b>"]

    subgraph memoa["Memoa [Système logiciel]"]
        direction TB
        spa["<b>Application web</b><br/><i>[SPA Preact + TypeScript, Vite, Tailwind]</i><br/>Pages + couche métier :<br/>synthèses, export PDF"]
        contrat["<b>Contrat « Api »</b><br/><i>[src/lib/api.ts]</i><br/>supabaseApi (en ligne)<br/>demoApi (démo)"]
        ls[("<b>Stockage navigateur</b><br/><i>[localStorage]</i><br/>mode démo")]
        api["<b>API REST Memoa</b><br/><i>[Fonction serverless Vercel, TypeScript]</i><br/>Routage, jeton, validation,<br/>erreurs — 21 routes /api/*"]
        db[("<b>Base de données</b><br/><i>[PostgreSQL – Supabase]</i><br/>7 tables, RLS,<br/>déclencheur et fonctions")]
    end

    auth["<b>Supabase Auth</b><br/><i>[Système externe]</i>"]
    mail["<b>Messagerie e-mail</b><br/><i>[Système externe]</i>"]

    alt -- "Utilise [HTTPS]" --> spa
    tut -- "GET /api/partages/:jeton [HTTPS]" --> api
    spa -- "api.listActivites(),<br/>api.saveSynthese()…" --> contrat
    contrat -- "fetch /api/…<br/>Bearer JWT [JSON]" --> api
    contrat -- "mode démo [JSON]" --> ls
    contrat -- "inscription, connexion,<br/>mot de passe [supabase-js]" --> auth
    api -- "vérifie le jeton" --> auth
    api -- "requêtes au nom de l'utilisateur,<br/>RLS appliquée [PostgREST]" --> db
    spa -- "lien de partage [mailto]" --> mail

    classDef person fill:#08427B,color:#fff,stroke:#073B6F
    classDef cont fill:#438DD5,color:#fff,stroke:#3C7FC0
    classDef ext fill:#8C8496,color:#fff,stroke:#736782
    class alt,tut person
    class spa,contrat,ls,api,db cont
    class auth,mail ext
```

| Conteneur | Technologie | Responsabilité | Code |
| --- | --- | --- | --- |
| Application web | Preact, TypeScript, Vite, Tailwind CSS | Affichage, saisie, état partagé, **couche métier** (synthèses, dates, PDF) | `src/` |
| Contrat « Api » | Interface TypeScript | Point de passage unique entre l'interface et les données | `src/lib/api.ts` |
| Stockage navigateur | `localStorage` | Données du mode démo, sans serveur | `src/lib/demoApi.ts` |
| API REST Memoa | Fonction serverless Vercel, TypeScript, sans framework | Routage, authentification, validation, traduction des erreurs | `api/` |
| Base de données | PostgreSQL (Supabase) | Stockage, contraintes, Row Level Security, fonctions SQL | `supabase/migrations/` |
| Supabase Auth | Service géré | Comptes, mots de passe hachés, jetons JWT, e-mails | — |

---

## 3. Architecture en couches

À l'intérieur des conteneurs, le code est rangé en quatre couches. Chaque couche ne dépend que de celle du dessous.

```mermaid
flowchart TB
    subgraph P["1. Présentation — src/pages, src/components"]
        pages["Pages : Dashboard, Journal, Calendar,<br/>Projects, Syntheses, Settings, Auth, Shared"]
        comp["Composants : Layout, ActivityModal,<br/>ProjectModal, ActivityRow, ui"]
    end
    subgraph M["2. Métier — src/lib"]
        store["store.tsx<br/>état partagé"]
        syn["synthesis.ts<br/>calcul + rédaction"]
        pdf["pdf.ts<br/>export PDF"]
        dates["dates.ts · categories.ts · types.ts"]
    end
    subgraph D["3. Accès aux données — contrat Api"]
        contrat["api.ts (interface Api)"]
        sapi["supabaseApi.ts"]
        dapi["demoApi.ts"]
    end
    subgraph S["4. Serveur et données — api/, supabase/"]
        rest["API REST : http.ts, validation.ts,<br/>supabase.ts, routes/*"]
        pg["PostgreSQL + RLS"]
    end

    P --> M
    M --> D
    contrat --> sapi
    contrat --> dapi
    sapi --> rest
    rest --> pg
```

| Couche | Ce qu'elle fait | Ce qu'elle ne fait pas |
| --- | --- | --- |
| Présentation | Afficher, recueillir la saisie, naviguer | Aucun calcul métier, aucun appel réseau direct |
| Métier | Règles de Memoa : bornes de période, statistiques, rédaction de la synthèse, durées, export | Ne sait pas où sont stockées les données |
| Accès aux données | Traduire les appels métier en requêtes (HTTP ou `localStorage`) | Ne contient pas de règle métier |
| Serveur et données | Vérifier l'identité, valider, stocker, isoler les comptes | Ne calcule pas les synthèses |

Le détail de la couche métier est dans [couche-metier.md](couche-metier.md).

---

## 4. Déroulé d'un cas d'utilisation complet

Exemple : « générer puis partager la synthèse de la semaine » (US09, US11, US13).

```mermaid
sequenceDiagram
    actor A as Alternant
    participant P as Page Synthèses
    participant M as synthesis.ts
    participant C as Contrat Api
    participant R as API REST
    participant B as PostgreSQL
    actor T as Tuteur

    A->>P: choisit « Hebdomadaire »
    P->>M: bornesPeriode('semaine', date)
    P->>M: calculerStats(activités, projets, début, fin)
    P->>M: redigerSynthese('semaine', stats)
    M-->>P: texte modifiable
    A->>P: relit, corrige, enregistre
    P->>C: saveSynthese(...)
    C->>R: POST /api/syntheses (Bearer JWT)
    R->>B: INSERT (RLS : user_id = auth.uid())
    A->>P: « Partager au tuteur »
    P->>C: createPartage(id, e-mail)
    C->>R: POST /api/syntheses/:id/partages
    R-->>C: jeton (32 caractères, 30 jours)
    P-->>A: lien /partage/<jeton> + mailto
    T->>R: GET /api/partages/<jeton> (sans compte)
    R->>B: lire_partage(jeton) — vérifie l'expiration
    R-->>T: auteur, entreprise, période, texte
```

---

## 5. Déploiement

| Élément | Où il tourne | Comment il est mis à jour |
| --- | --- | --- |
| Interface (fichiers statiques `dist/`) | CDN Vercel | Automatiquement à chaque push sur `main` |
| API (`api/index.ts`) | Fonction serverless Vercel | En même temps que l'interface |
| Comptes | Supabase Auth | Géré par Supabase |
| Base de données | PostgreSQL Supabase | Migrations SQL (`npm run db:push` ou intégration GitHub) |
| Mode démo | Navigateur de l'utilisateur | — |

En local, `npm run dev` sert l'interface **et** l'API sur le même port, grâce à une extension Vite (`vite.config.ts`) qui exécute le même code que Vercel.
