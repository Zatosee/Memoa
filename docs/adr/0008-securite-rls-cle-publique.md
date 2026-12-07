# ADR 0008 — Isolation des données par la Row Level Security, avec la seule clé publique

**Statut :** acceptée

## Contexte

Chaque utilisateur ne doit voir que ses données. Si l'API utilisait la clé `service_role` de Supabase, une seule erreur dans une route exposerait les données de tous les comptes.

## Décision

L'API n'utilise **que la clé publique** et transmet le **jeton de l'utilisateur** à chaque requête. La **Row Level Security** est activée sur les sept tables : chaque politique compare le propriétaire de la ligne à `auth.uid()`. Les trois fonctions à droits élevés (`creer_profil`, `lire_partage`, `supprimer_mon_compte`) sont volontairement limitées.

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Clé service_role côté API et filtrage dans le code | Toute la sécurité repose sur l'absence de bug dans chaque route. |
| Accès direct depuis l'interface avec RLS seule | Sûr, mais écarté pour les raisons de l'ADR 0003. |

## Conséquences

- Double protection : l'API refuse sans jeton (401), la base refuse les lignes d'un autre compte.
- Une ressource d'un autre utilisateur renvoie 404 : l'API ne révèle pas son existence.
- Les politiques RLS doivent être écrites et relues avec soin pour chaque nouvelle table.
