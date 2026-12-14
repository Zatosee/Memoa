# Architecture

Ce document montre comment Memoa est construit, avec le modèle **C4** (niveaux 1 et 2) puis les couches du code.
Les mêmes schémas existent au format draw.io dans `diagrammes/memoa-c4.drawio`.

## 1. Contexte (C4 niveau 1)

Qui utilise Memoa, et avec quoi Memoa communique.

```mermaid
flowchart TB
    alt["👤 Alternant ou stagiaire<br/>saisit ses activités,<br/>génère ses synthèses"]
    tut["👤 Tuteur<br/>lit une synthèse partagée,<br/>sans compte"]
    memoa["<b>Memoa</b><br/>application web"]
    supa["Supabase<br/>comptes et base de données"]
    vercel["Vercel<br/>hébergement"]
    mail["Messagerie e-mail"]

    alt --> memoa
    tut --> memoa
    memoa --> supa
    vercel --> memoa
    memoa --> mail
    mail --> tut
```

| Élément | Rôle |
| --- | --- |
| Alternant ou stagiaire | Utilisateur principal, avec un compte |
| Tuteur | Lit une synthèse grâce à un lien, sans compte |
| Supabase | Gère les comptes et stocke les données |
| Vercel | Héberge le site et fait tourner l'API |
| Messagerie | Sert à envoyer le lien au tuteur |

## 2. Conteneurs (C4 niveau 2)

Les grands blocs de Memoa et comment ils se parlent.

```mermaid
flowchart LR
    alt["👤 Alternant"]
    tut["👤 Tuteur"]
    subgraph memoa["Memoa"]
        spa["Application web<br/>Preact + TypeScript"]
        api["API REST<br/>fonction Vercel"]
        db[("Base PostgreSQL<br/>Supabase")]
    end
    auth["Supabase Auth"]

    alt --> spa
    tut -- "lien de partage" --> api
    spa -- "requêtes + jeton" --> api
    spa -- "connexion" --> auth
    api -- "vérifie le jeton" --> auth
    api -- "lit et écrit" --> db
```

| Bloc | Technologie | Rôle | Dossier |
| --- | --- | --- | --- |
| Application web | Preact, TypeScript, Tailwind | Écrans, saisie, synthèses, PDF | `src/` |
| API REST | Fonction serverless Vercel | Vérifier le jeton et les données, interroger la base | `api/` |
| Base de données | PostgreSQL (Supabase) | Stocker les données, isoler chaque compte (RLS) | `supabase/` |
| Supabase Auth | Service Supabase | Comptes, mots de passe, jetons de connexion | — |

## 3. Les couches du code

Le code est rangé en couches. Chaque couche n'utilise que celles qui sont en dessous.

```mermaid
flowchart TB
    P["<b>Interface</b><br/>src/pages, src/components"]
    L["<b>Outils de l'interface</b><br/>src/lib : accès aux données,<br/>état partagé, PDF"]
    M["<b>Couche métier</b><br/>src/metier : règles,<br/>dates, synthèses"]
    A["<b>API REST</b><br/>api/"]
    B[("<b>Base de données</b><br/>Supabase")]

    P --> L
    P --> M
    L --> A
    A --> M
    A --> B
```

| Couche | Ce qu'elle fait | Ce qu'elle ne fait pas |
| --- | --- | --- |
| Interface | Afficher et recueillir la saisie | Pas de calcul, pas d'appel direct à la base |
| Outils de l'interface | Envoyer les requêtes à l'API (ou au mode démo), garder les données en mémoire, créer le PDF | Pas de règle métier |
| Couche métier | Les règles de Memoa : durées, validation, synthèses | Ne sait pas où sont stockées les données |
| API REST | Vérifier le jeton et les données, interroger la base | Ne calcule pas les synthèses |
| Base de données | Stocker et protéger les données | — |

La couche métier est détaillée dans [couche-metier.md](couche-metier.md).

## 4. Exemple : générer et partager une synthèse

```mermaid
sequenceDiagram
    actor A as Alternant
    participant P as Page Synthèses
    participant M as src/metier
    participant R as API REST
    participant B as Base
    actor T as Tuteur

    A->>P: choisit « Hebdomadaire »
    P->>M: calcule et rédige la synthèse
    M-->>P: texte modifiable
    A->>P: relit et enregistre
    P->>R: POST /api/syntheses
    R->>B: enregistre
    A->>P: « Partager au tuteur »
    P->>R: POST /api/syntheses/:id/partages
    R-->>P: lien valable 30 jours
    T->>R: ouvre le lien (sans compte)
    R-->>T: la synthèse, en lecture seule
```

## 5. Où tourne chaque partie

| Partie | Où | Mise à jour |
| --- | --- | --- |
| Site | Vercel | Automatique à chaque push sur `main` |
| API | Vercel (fonction serverless) | En même temps que le site |
| Base et comptes | Supabase | Par les fichiers SQL de `supabase/migrations/` |
| Mode démo | Navigateur de l'utilisateur | — |

En local, `npm run dev` lance le site **et** l'API ensemble.
