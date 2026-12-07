# ADR 0005 — Synthèse calculée dans l'application, sans IA ni service extérieur

**Statut :** acceptée

## Contexte

La synthèse est la fonction phare. On pourrait la faire rédiger par un modèle de langage, mais les activités contiennent des informations d'entreprise, le service serait payant et le résultat variable d'une fois à l'autre.

## Décision

La synthèse est **calculée dans le navigateur** (`src/lib/synthesis.ts`) à partir des activités déjà chargées : bornes de la période, statistiques, puis un texte construit en quatre parties fixes. L'utilisateur relit et corrige le texte avant de l'enregistrer.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| API d'un modèle de langage (IA générative) | Texte plus naturel, mais données envoyées à un tiers, coût, temps d'attente et résultat non reproductible. |
| Calcul côté serveur | Possible, mais inutile : les données sont déjà dans le navigateur. |

## Conséquences

- Gratuit, immédiat, hors ligne en mode démo, et aucune donnée ne quitte l'application.
- Résultat déterministe : il peut être testé automatiquement (`tests/synthese.test.ts`).
- Style de rédaction plus mécanique : c'est pourquoi le texte reste modifiable.
