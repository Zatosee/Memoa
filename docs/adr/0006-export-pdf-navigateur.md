# ADR 0006 — Export PDF généré dans le navigateur avec jsPDF

**Statut :** acceptée

## Contexte

L'utilisateur doit pouvoir joindre sa synthèse à un e-mail ou à son rapport (US11).

## Décision

Générer le PDF **dans le navigateur** avec **jsPDF** (`src/lib/pdf.ts`), au format A4 : bandeau, période, auteur, indicateurs, barres de répartition par catégorie, texte.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Génération côté serveur (Puppeteer) | Rendu fidèle, mais lourd pour une fonction serverless et plus lent. |
| Impression du navigateur | Aucune maîtrise de la mise en page. |

## Conséquences

- Aucun serveur sollicité, export instantané.
- Mise en page écrite à la main (coordonnées), plus longue à faire évoluer.
