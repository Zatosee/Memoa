# ADR 0009 — Hébergement sur Vercel, API en une seule fonction serverless

**Statut :** acceptée

## Contexte

Il faut héberger l'interface et l'API gratuitement, avec un déploiement simple, sans serveur à administrer.

## Décision

Héberger sur **Vercel** : l'interface en fichiers statiques et l'API en **une seule fonction serverless** (`api/index.ts`) qui fait son propre routage. `vercel.json` redirige `/api/*` vers cette fonction et le reste vers `index.html`. En local, une extension Vite exécute le même code.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Une fonction par route | Démarrages à froid multipliés et code partagé dupliqué. |
| Netlify ou Render | Équivalents ; Vercel détecte Vite directement et redéploie à chaque push GitHub. |

## Conséquences

- Déploiement automatique à chaque push sur `main`.
- Même comportement en local et en production.
- Dépendance à la plateforme pour l'exécution de l'API (le code reste du TypeScript standard, déplaçable).
