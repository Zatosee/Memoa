# Traçabilité : besoins → conception → réalisation → résultats

Ce document relie chaque besoin du cahier des charges à la façon dont il a été conçu, à l'endroit où il est codé, et à la preuve qu'il fonctionne.

**Comment lire la matrice :** une ligne par user story. On part du besoin (colonne de gauche) et on suit la chaîne jusqu'au résultat (colonne de droite).

## 1. Vue d'ensemble

```mermaid
flowchart LR
    B["<b>Besoins</b><br/>8 modules fonctionnels<br/>4 personas"] --> US["<b>User stories</b><br/>US01 → US14<br/>priorisées"]
    US --> C["<b>Conception</b><br/>Maquettes Figma<br/>Cas d'utilisation · E/A<br/>C4 · ADR"]
    C --> R["<b>Réalisation</b><br/>Pages · couche métier<br/>contrat Api · API REST<br/>base + RLS"]
    R --> V["<b>Résultats</b><br/>20 tests automatisés<br/>vérifications manuelles<br/>site en ligne"]
```

## 2. Matrice de traçabilité

| US | Besoin (priorité) | Conception | Réalisation | Vérification | Résultat |
| --- | --- | --- | --- | --- | --- |
| US01 | Créer un compte avec e-mail et statut (indispensable) | Maquette « Créer un compte » ; table `profils` ; ADR 0002 | `pages/Auth.tsx` ; Supabase Auth + déclencheur `creer_profil` | Inscription vérifiée à la main sur le site ; migration testée sur un PostgreSQL local | ✅ Réalisé, vérifié à la main |
| US02 | Se connecter et rester connecté (indispensable) | Maquette « Connexion » (« Se souvenir de moi ») | `pages/Auth.tsx`, `supabaseApi.ts` (`localStorage` / `sessionStorage`) | `api.test.ts` (401 sans être connecté) ; connexion vérifiée à la main | ✅ Réalisé et testé |
| US03 | Ajouter une activité : date, titre, description (indispensable) | Maquette « Nouvelle activité » ; table `activites` | `components/ActivityModal.tsx` ; `POST /api/activites` | `validation.test.ts` (titre vide, date invalide) | ✅ Réalisé et testé |
| US04 | Heure de début et de fin, durée calculée (indispensable) | Maquette (« Durée calculée : 2 h 30 ») ; contrainte SQL `heure_fin > heure_debut` | `ActivityModal.tsx`, `dates.ts` (`durationMin`) | `dates.test.ts` (durée de 150 min) ; `api.test.ts` (fin avant début → 400) | ✅ Réalisé et testé |
| US05 | Outils utilisés et catégorie (importante) | Maquette (pastilles d'outils, catégories en couleur) ; tables `outils` + `activite_outil` | `ActivityModal.tsx`, `categories.ts` ; route `activites.ts` (table de liaison) | `validation.test.ts` (catégorie inconnue, outils en double) | ✅ Réalisé et testé |
| US06 | Modifier ou supprimer une activité (indispensable) | Menu « ⋯ » de la maquette | `ActivityModal.tsx` ; `PUT` / `DELETE /api/activites/:id` | Modification et suppression vérifiées à la main | ✅ Réalisé, vérifié à la main |
| US07 | Filtrer par catégorie et rechercher (importante) | Maquette « Journal de bord » (filtre, barre de recherche) | `pages/Journal.tsx` (filtre et recherche dans le navigateur) ; l'API propose aussi `?categorie=` | Vérification manuelle de l'écran | ✅ Réalisé, écran vérifié à la main |
| US08 | Vue de la semaine heure par heure (bonus) | Maquette « Calendrier » | `pages/Calendar.tsx`, `dates.ts` | `dates.test.ts` (lundi de la semaine) ; vérification manuelle | ✅ Réalisé |
| US09 | Générer la synthèse de la semaine (indispensable) | Maquette « Mes synthèses » ; diagramme de séquence ; ADR 0005 | `synthesis.ts`, `pages/Syntheses.tsx` | `synthese.test.ts` (6 tests : total, catégorie principale, jour manquant, texte) | ✅ Réalisé et testé |
| US10 | Choisir la période (importante) | Onglets Journalière / Hebdomadaire / Mensuelle / Annuelle | `bornesPeriode`, `decalerPeriode` | `synthese.test.ts` (bornes d'une semaine) ; `dates.test.ts` (fin de mois) | ✅ Réalisé et testé |
| US11 | Relire, modifier, exporter en PDF (indispensable) | Boutons « Copier », « Exporter en PDF » ; ADR 0006 | Texte modifiable dans `Syntheses.tsx` ; `pdf.ts` (jsPDF) | PDF vérifié visuellement | ✅ Réalisé ; PDF non testé automatiquement |
| US12 | Créer des projets qui regroupent les activités (importante) | Maquette « Mes projets » ; table `projets` | `pages/Projects.tsx`, `ProjectModal.tsx` ; `/api/projets` | Vérification manuelle (création, activités rattachées) | ✅ Réalisé, vérifié à la main |
| US13 | Le tuteur ouvre la synthèse depuis un lien (bonus) | Cas d'utilisation « Lire la synthèse partagée » ; table `partages` ; fonction `lire_partage` | `pages/Shared.tsx` ; `/api/syntheses/:id/partages`, `/api/partages/:jeton` | Lien inconnu vérifié sur le site en ligne | 🟡 Réalisé ; parcours complet en ligne à vérifier avec un vrai compte |
| US14 | Modifier son profil, supprimer son compte (indispensable) | Maquette « Paramètres » ; cascades SQL ; fonction `supprimer_mon_compte` | `pages/Settings.tsx` ; `/api/profil` | Modification du profil vérifiée à la main | ✅ Réalisé, vérifié à la main |

**Bilan :** 14 user stories sur 14 réalisées. 13 sont couvertes par des tests automatisés ou des vérifications manuelles complètes ; US13 reste à vérifier de bout en bout sur la base en ligne.

## 3. Besoins non fonctionnels

| Besoin | Conception | Réalisation | Vérification |
| --- | --- | --- | --- |
| Chaque utilisateur ne voit que ses données | ADR 0008 (RLS + clé publique) | Politiques RLS sur les 7 tables ; jeton transmis par l'API | `api.test.ts` (401 sans être connecté) ; lecture des tables sans compte : aucune ligne |
| Le tuteur n'a accès qu'au strict nécessaire | Type `SynthesePartagee` | Fonction `lire_partage` (7 colonnes) | Vérification manuelle du lien de partage |
| Données refusées avec un message clair | ADR 0003 | `validation.ts`, format d'erreur unique | `validation.test.ts`, `api.test.ts` |
| Aucune donnée envoyée à un service extérieur pour la synthèse | ADR 0005 | Calcul dans `synthesis.ts` | `synthese.test.ts` (fonctionne sans réseau) |
| Application essayable sans compte | ADR 0004 | Mode démo (`demoApi.ts`) | Essai du mode démo à la main |
| Hébergement gratuit, déploiement automatique | ADR 0009 | Vercel + Supabase | Site en ligne : https://memoa-rho.vercel.app |

## 4. Écarts entre la maquette et l'application

| Élément de la maquette | Dans l'application | Raison |
| --- | --- | --- |
| « Continuer avec Google » | Retiré | Connexion par e-mail uniquement dans cette version ; fournisseur Google prévu en évolution |
| « Compétences mobilisées » dans la fenêtre d'activité | Non réalisé | Hors des user stories ; piste pour le livret d'apprentissage |
| Rappels (quotidien, synthèse prête) | Préférences enregistrées, aucun e-mail envoyé | Nécessite une tâche planifiée côté serveur |
| « Envoi automatique au tuteur » | Ouverture de la messagerie de l'utilisateur avec le lien | Nécessite un service d'envoi d'e-mails |
| Sélecteur de langue « FR » | Non réalisé | Application en français uniquement |
