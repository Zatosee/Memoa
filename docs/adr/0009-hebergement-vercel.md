# ADR 0009 — Hébergement sur Vercel

**Statut :** acceptée

## Le problème

Il fallait héberger le site et l'API gratuitement, sans serveur à gérer.

## La décision

Le site et l'API sont sur **Vercel**. L'API est **une seule fonction serverless** (`api/index.ts`) qui fait son propre routage.

## Pourquoi pas autre chose ?

- **Une fonction par route** : plus de démarrages lents et du code dupliqué.
- **Netlify ou Render** : équivalents, mais Vercel détecte Vite tout seul.

## Conséquences

- Mise en ligne automatique à chaque push sur `main`.
- Même comportement en local et en ligne.
