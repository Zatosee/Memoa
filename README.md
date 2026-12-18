# Memoa

Ce README à été générer par l'intelligence artificielle avec un certains nombres de directive permettant au professeur de retrouver les différentes méthodes de fonctionnement par catégories comme l'api.
Je tiens également à ajouter que suite à notre oral, j'ai remanié les fichiers afin de mettre toute la couche métier dans un fichier src/métier au lieu de la séparer à droite à gauche.

Memoa est un journal de bord pour les alternants et les stagiaires. On note ses missions chaque jour, puis Memoa génère une synthèse (jour, semaine, mois ou année) qu'on peut relire, exporter en PDF ou partager à son tuteur.

Projet personnel de développement logiciel – Steve Saissac.
Site en ligne : https://memoa-rho.vercel.app

---

## Ce que fait l'application

| Fonction | En bref |
| --- | --- |
| Compte | Inscription, connexion, « se souvenir de moi », mot de passe oublié, suppression du compte |
| Journal | Ajouter, modifier, supprimer une activité ; rechercher et filtrer par catégorie |
| Calendrier | La semaine heure par heure, avec les journées non renseignées |
| Projets | Regrouper ses activités par projet, avec un avancement en % |
| Synthèses | Générées automatiquement, modifiables, exportables en PDF |
| Partage | Un lien en lecture seule (30 jours) que le tuteur ouvre sans compte |

## Les technologies

| Pour… | J'utilise | Pourquoi |
| --- | --- | --- |
| L'interface | Preact + Vite, en TypeScript | Comme React, mais beaucoup plus léger |
| Le style | Tailwind CSS | Reprend les couleurs et la police de la maquette Figma |
| L'API | Une fonction serverless Vercel, en TypeScript | Vérifie la connexion et les données avant la base |
| La base et les comptes | Supabase (PostgreSQL + Auth) | Base relationnelle gratuite, comptes déjà gérés |
| Le PDF | jsPDF | Le PDF est créé directement dans le navigateur |
| Les tests | Vitest | 25 tests automatisés |
| L'hébergement | Vercel | Mise en ligne automatique à chaque push sur GitHub |

## Comment c'est organisé

L'application est découpée en trois couches :

```mermaid
flowchart LR
    I["Interface<br/>src/pages, src/components"] --> M["Couche métier<br/>src/metier"]
    I --> D["Accès aux données<br/>src/lib"]
    D --> A["API REST<br/>api/"]
    A --> M
    A --> B[("Supabase<br/>PostgreSQL")]
```

| Dossier | Rôle |
| --- | --- |
| `src/pages`, `src/components` | **Interface** : les écrans et les fenêtres de saisie |
| `src/metier` | **Couche métier** : les règles de Memoa (calcul des durées, génération des synthèses, règles de validation). Elle est utilisée par l'interface **et** par l'API |
| `src/lib` | **Outils de l'interface** : accès aux données, état partagé, export PDF, couleurs des catégories |
| `api` | **API REST** : vérifie le jeton de connexion et les données, puis interroge Supabase |
| `supabase` | **Base de données** : tables et règles de sécurité (SQL) |
| `tests` | Les 25 tests automatisés |
| `docs` | La documentation détaillée |
| `diagrammes` | Les diagrammes draw.io (cas d'utilisation, modèle de données, séquence, C4) |
| `rendu` | Le rapport Word et les traces d'utilisation de l'IA |

## Lancer le projet

Il faut Node.js 20 ou plus récent.

```bash
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:5173.

Sans configuration, Memoa démarre en **mode démo** : les données restent dans le navigateur. Le bouton « Essayer avec des données de démo » remplit un compte d'exemple.

Pour utiliser la vraie base, copie `.env.example` en `.env` et renseigne `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (voir [docs/installation.md](docs/installation.md)).

| Commande | Effet |
| --- | --- |
| `npm run dev` | Lance le site et l'API en local |
| `npm test` | Lance les tests |
| `npm run build` | Vérifie le code et construit le site |

## La documentation

| Document | Contenu |
| --- | --- |
| [docs/couche-metier.md](docs/couche-metier.md) | Ce que contient la couche métier et comment la synthèse est calculée |
| [docs/architecture.md](docs/architecture.md) | Les schémas d'architecture (C4) et les couches |
| [docs/api.md](docs/api.md) | Les routes de l'API et le format des erreurs |
| [docs/base-de-donnees.md](docs/base-de-donnees.md) | Les tables et la sécurité (RLS) |
| [docs/tests.md](docs/tests.md) | La liste des tests et leurs résultats |
| [docs/tracabilite.md](docs/tracabilite.md) | Le lien entre chaque user story, le code et sa vérification |
| [docs/installation.md](docs/installation.md) | Installer, brancher Supabase, déployer sur Vercel, dépannage |
| [docs/adr/](docs/adr/README.md) | Les choix techniques et leurs raisons (11 décisions) |

## Limites connues

- Les rappels sont enregistrés dans le profil, mais aucun e-mail n'est envoyé.
- Le partage ouvre la messagerie de l'utilisateur avec le lien : l'envoi n'est pas automatique.
- Les tests simulent Supabase : la sécurité de la vraie base est vérifiée à la main.
- En mode démo, un lien de partage ne s'ouvre que dans le navigateur qui l'a créé.
