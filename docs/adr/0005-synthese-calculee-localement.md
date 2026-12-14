# ADR 0005 — La synthèse est calculée dans l'application, sans IA

**Statut :** acceptée

## Le problème

La synthèse est la fonction principale. Une IA aurait pu la rédiger, mais les activités contiennent des informations d'entreprise, et ce serait payant et différent à chaque fois.

## La décision

La synthèse est **calculée dans le navigateur** par la couche métier (`src/metier/synthese.ts`) : période, chiffres, puis un texte en 4 parties. L'utilisateur peut le modifier.

## Pourquoi pas autre chose ?

- **Une IA** : texte plus naturel, mais données envoyées à un tiers, coût et résultat imprévisible.
- **Calcul côté serveur** : inutile, les données sont déjà dans le navigateur.

## Conséquences

- Gratuit, immédiat, et aucune donnée ne quitte l'application.
- Toujours le même résultat, donc facile à tester.
- Le style est un peu mécanique, c'est pourquoi le texte reste modifiable.
