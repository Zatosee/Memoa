# ADR 0008 — La sécurité repose sur la RLS et la clé publique

**Statut :** acceptée

## Le problème

Chaque utilisateur ne doit voir que ses données. Si l'API utilisait la clé « tout-puissante » de Supabase, une seule erreur dans une route exposerait tous les comptes.

## La décision

L'API n'utilise **que la clé publique** et transmet le **jeton de l'utilisateur**. La **Row Level Security** est activée sur toutes les tables : chacun ne voit que ses lignes.

## Pourquoi pas autre chose ?

- **Clé « service_role » côté API** : toute la sécurité dépendrait de l'absence de bug.
- **Accès direct depuis le site** : sûr, mais écarté pour les raisons de l'ADR 0003.

## Conséquences

- Double protection : l'API refuse sans jeton, la base refuse les données des autres.
- Les règles RLS doivent être écrites avec soin pour chaque nouvelle table.
