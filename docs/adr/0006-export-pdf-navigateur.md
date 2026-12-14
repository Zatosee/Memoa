# ADR 0006 — Le PDF est créé dans le navigateur avec jsPDF

**Statut :** acceptée

## Le problème

L'utilisateur doit pouvoir joindre sa synthèse à un e-mail ou à un rapport.

## La décision

Le PDF est généré **dans le navigateur** avec **jsPDF** (`src/lib/pdf.ts`), au format A4.

## Pourquoi pas autre chose ?

- **PDF côté serveur** : lourd et plus lent.
- **Imprimer la page** : pas de contrôle sur la mise en page.

## Conséquences

- Export instantané, sans serveur.
- La mise en page est écrite à la main, donc plus longue à modifier.
