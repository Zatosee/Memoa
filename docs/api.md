# L'API REST

L'API fait le lien entre le site et la base de données. Elle est écrite en TypeScript et tourne sur Vercel sous forme de **fonction serverless** (pas de serveur à gérer).

## Comment une requête est traitée

1. Le site envoie une requête, par exemple `GET /api/activites`, avec son **jeton de connexion**.
2. L'API **vérifie le jeton** auprès de Supabase. S'il manque ou est expiré : erreur 401.
3. L'API **vérifie les données** envoyées avec les règles de la couche métier (`src/metier/regles.ts`). Si une donnée est fausse : erreur 400 avec un message clair.
4. L'API **interroge Supabase** au nom de l'utilisateur : la base ne lui renvoie que ses propres données.
5. L'API **répond en JSON**.

L'API n'a aucun droit spécial : elle utilise la clé publique de Supabase et le jeton de l'utilisateur.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `api/index.ts` | Point d'entrée de la fonction Vercel |
| `api/_lib/app.ts` | La liste des routes |
| `api/_lib/http.ts` | Un petit routeur fait maison, les réponses et les erreurs JSON |
| `api/_lib/supabase.ts` | La vérification du jeton |
| `api/_lib/validation.ts` | La lecture et la vérification des champs reçus |
| `api/_lib/routes/` | Les routes, une famille par fichier |

## Les routes

Toutes les routes commencent par `/api`. Sauf mention « public », il faut être connecté.

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/health` | L'API fonctionne-t-elle ? (public) |
| GET | `/profil` | Lire son profil |
| PATCH | `/profil` | Modifier son profil |
| DELETE | `/profil` | Supprimer son compte et ses données |
| GET | `/activites` | Lister ses activités |
| POST | `/activites` | Créer une activité |
| GET / PUT / DELETE | `/activites/:id` | Lire, modifier, supprimer une activité |
| GET | `/projets` | Lister ses projets |
| POST | `/projets` | Créer un projet |
| GET / PUT / DELETE | `/projets/:id` | Lire, modifier, supprimer un projet |
| GET | `/syntheses` | Lister ses synthèses |
| POST | `/syntheses` | Enregistrer une synthèse |
| GET / PUT / DELETE | `/syntheses/:id` | Lire, modifier, supprimer une synthèse |
| POST | `/syntheses/:id/partages` | Créer un lien de partage (30 jours) |
| GET | `/partages/:jeton` | Lire une synthèse partagée (public) |

## Exemple

```http
POST /api/activites
Authorization: Bearer <jeton>

{ "date": "2026-12-01", "titre": "Page d'accueil", "heure_debut": "09:00",
  "heure_fin": "12:00", "categorie": "developpement", "outils": ["VS Code"] }
```

Réponse `201` : l'activité créée, en JSON.

Si l'heure de fin est avant l'heure de début, la réponse est `400` :

```json
{ "error": { "code": "donnees_invalides", "message": "L'heure de fin doit être après l'heure de début." } }
```

## Les erreurs

| Code | Quand |
| --- | --- |
| 400 | Une donnée est invalide |
| 401 | On n'est pas connecté, ou le jeton a expiré |
| 404 | La ressource n'existe pas (ou appartient à quelqu'un d'autre) |
| 405 | La route existe, mais pas avec cette méthode |
| 500 | Erreur inattendue |
| 503 | Les variables Supabase ne sont pas configurées |
