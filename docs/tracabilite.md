# Traçabilité

Ce tableau relie chaque user story à l'endroit où elle est codée et à la façon dont elle a été vérifiée.

```mermaid
flowchart LR
    B["Besoins"] --> US["User stories<br/>US01 à US14"] --> C["Conception<br/>maquettes, diagrammes"] --> R["Code"] --> V["Vérification<br/>tests, essais"]
```

| US | Besoin | Où dans le code | Vérification | État |
| --- | --- | --- | --- | --- |
| US01 | Créer un compte | `pages/Auth.tsx`, `metier/regles.ts` (mot de passe) | Test des règles ; essai sur le site | ✅ |
| US02 | Se connecter et rester connecté | `pages/Auth.tsx`, `lib/supabaseApi.ts` | Test API (401) ; essai sur le site | ✅ |
| US03 | Ajouter une activité | `components/ActivityModal.tsx`, `POST /api/activites` | Tests de validation | ✅ |
| US04 | Heures de début et de fin, durée calculée | `metier/dates.ts`, `metier/regles.ts` | Tests des dates, des règles et de l'API | ✅ |
| US05 | Outils et catégorie | `metier/categories.ts`, `ActivityModal.tsx` | Tests de validation et des règles | ✅ |
| US06 | Modifier ou supprimer une activité | `ActivityModal.tsx`, `/api/activites/:id` | Essai à la main | ✅ |
| US07 | Filtrer et rechercher | `pages/Journal.tsx` | Essai à la main | ✅ |
| US08 | Vue de la semaine heure par heure | `pages/Calendar.tsx`, `metier/dates.ts` | Test des dates ; essai à la main | ✅ |
| US09 | Générer la synthèse de la semaine | `metier/synthese.ts`, `pages/Syntheses.tsx` | 6 tests des synthèses | ✅ |
| US10 | Choisir la période | `metier/synthese.ts` (`bornesPeriode`) | Tests des synthèses et des dates | ✅ |
| US11 | Relire, modifier, exporter en PDF | `pages/Syntheses.tsx`, `lib/pdf.ts` | PDF vérifié à la main | ✅ |
| US12 | Créer des projets | `pages/Projects.tsx`, `/api/projets` | Essai à la main | ✅ |
| US13 | Le tuteur ouvre la synthèse par un lien | `pages/Shared.tsx`, `/api/partages/:jeton` | Lien inconnu testé en ligne | 🟡 parcours complet à vérifier avec un vrai compte |
| US14 | Modifier son profil, supprimer son compte | `pages/Settings.tsx`, `/api/profil` | Essai à la main | ✅ |

**Bilan :** les 14 user stories sont réalisées. Seule US13 reste à vérifier de bout en bout sur la base en ligne.

## Écarts avec la maquette

| Dans la maquette | Dans l'application | Pourquoi |
| --- | --- | --- |
| « Continuer avec Google » | Retiré | Connexion par e-mail uniquement pour cette version |
| « Compétences mobilisées » | Non réalisé | Hors des user stories |
| Rappels par e-mail | Préférence enregistrée, pas d'e-mail envoyé | Il faudrait une tâche planifiée côté serveur |
| Envoi automatique au tuteur | Ouverture de la messagerie avec le lien | Il faudrait un service d'envoi d'e-mails |
