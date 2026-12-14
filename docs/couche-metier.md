# La couche métier

La couche métier, ce sont **les règles propres à Memoa**, séparées de l'affichage et de la base de données. Par exemple : calculer la durée d'une activité, vérifier qu'elle finit après avoir commencé, ou générer une synthèse.

Elle est rangée dans un seul dossier : **`src/metier/`**. Ce sont de simples fonctions, sans écran ni accès au réseau, ce qui permet de les tester facilement.

## Qui l'utilise

```mermaid
flowchart LR
    I["Interface<br/>(formulaires, pages)"] --> M["src/metier"]
    A["API REST<br/>(validation côté serveur)"] --> M
    T["Tests<br/>(Vitest)"] --> M
```

Les règles sont écrites **une seule fois** : le formulaire et l'API utilisent la même fonction, donc ils ne peuvent pas se contredire.

## Les fichiers

| Fichier | Contenu |
| --- | --- |
| `types.ts` | Les objets de Memoa : Profil, Activité, Projet, Synthèse |
| `categories.ts` | Les 5 catégories (Développement, Réunion, Support, Documentation, Formation) et les outils suggérés |
| `dates.ts` | Les calculs de dates et de durées (début de semaine, fin du mois, « 2 h 30 »…) |
| `regles.ts` | Les règles de validation et les messages d'erreur |
| `synthese.ts` | La génération des synthèses |
| `index.ts` | Le point d'entrée qui regroupe tout |

## Les règles (`regles.ts`)

| Règle | Fonction |
| --- | --- |
| Une activité finit après avoir commencé | `heuresValides` |
| Une période ne finit pas avant de commencer | `periodeValide` |
| L'avancement d'un projet est un entier de 0 à 100 | `avancementValide` |
| Le mot de passe fait 8 caractères minimum, dont 1 chiffre | `motDePasseValide` |
| La liste d'outils est nettoyée (espaces, vides, doublons) | `nettoyerOutils` |
| Taille maximale des textes (titre 200, description 5 000…) | `LIMITES` |

La base de données répète les règles les plus importantes (par exemple « fin après début ») : si une règle était oubliée, la base la bloquerait quand même.

## Comment la synthèse est calculée (`synthese.ts`)

C'est la fonction principale de Memoa. Elle se fait en 3 étapes, sans IA ni service extérieur :

1. **Trouver la période** (`bornesPeriode`) : une semaine va du lundi au vendredi, un mois du 1er au dernier jour, etc.
2. **Calculer les chiffres** (`calculerStats`) : le total d'heures, le temps par catégorie, par outil et par projet, et les jours non renseignés (sans compter les week-ends ni les jours à venir).
3. **Rédiger le texte** (`redigerSynthese`), en 4 parties :
   - un **résumé** ;
   - les **réalisations principales** (les 5 activités les plus longues) ;
   - la **répartition du temps** par catégorie ;
   - les **points à aborder avec le tuteur** (les jours non renseignés).

L'utilisateur peut ensuite relire et modifier le texte avant de l'enregistrer.

## Ce qui n'est pas dans la couche métier

| Dossier | Pourquoi ce n'est pas du métier |
| --- | --- |
| `src/lib/` | Accès aux données, état de l'interface, export PDF, couleurs : c'est de la technique, pas des règles |
| `api/` | Recevoir une requête, vérifier le jeton, répondre en JSON : c'est le rôle de l'API |
| `src/pages/`, `src/components/` | L'affichage |
