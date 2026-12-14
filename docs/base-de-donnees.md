# La base de données

Les données sont dans **Supabase**, une base **PostgreSQL**. Supabase gère aussi les comptes (inscription, connexion, mots de passe).
Le schéma complet est dans `supabase/migrations/20261202000000_schema_table_creation.sql`, et le diagramme dans `diagrammes/memoa-modele-donnees.drawio`.

## Les tables

```mermaid
erDiagram
    PROFILS ||--o{ PROJETS : "possède"
    PROFILS ||--o{ ACTIVITES : "saisit"
    PROFILS ||--o{ SYNTHESES : "génère"
    PROJETS |o--o{ ACTIVITES : "regroupe"
    ACTIVITES ||--o{ ACTIVITE_OUTIL : "utilise"
    OUTILS ||--o{ ACTIVITE_OUTIL : "sert dans"
    SYNTHESES ||--o{ PARTAGES : "partagée par"
```

| Table | Contenu |
| --- | --- |
| `profils` | Une ligne par compte : prénom, nom, statut, entreprise, tuteur… |
| `activites` | Les activités : date, titre, horaires, catégorie, projet (facultatif) |
| `projets` | Les projets : nom, description, avancement, statut |
| `outils` | Les outils saisis par l'utilisateur (VS Code, Figma…) |
| `activite_outil` | Table de liaison : une activité peut avoir plusieurs outils, un outil sert dans plusieurs activités |
| `syntheses` | Les synthèses enregistrées : période et texte |
| `partages` | Les liens de partage : jeton unique et date d'expiration |

Chaque ligne appartient à un utilisateur : directement par un `user_id` (activités, projets, outils, synthèses), par son `id` pour le profil, ou indirectement pour les partages (via la synthèse) et la table de liaison (via l'activité).

## Ce qui se passe quand on supprime

| Si on supprime… | …alors |
| --- | --- |
| Un compte | Toutes ses données sont supprimées |
| Un projet | Ses activités sont gardées, mais détachées du projet |
| Une synthèse | Ses liens de partage sont supprimés |

## La sécurité : la Row Level Security (RLS)

La RLS est une règle posée sur chaque table : **un utilisateur ne voit que ses propres lignes**. Même si l'API avait un bug, la base refuserait de donner les données d'un autre compte. Sans être connecté, on ne voit aucune ligne.

## Les fonctions SQL

| Fonction | Rôle |
| --- | --- |
| `creer_profil()` | Crée automatiquement le profil à l'inscription |
| `lire_partage(jeton)` | Donne au tuteur la synthèse liée à un lien encore valide, sans compte |
| `supprimer_mon_compte()` | Supprime le compte de l'utilisateur connecté |
