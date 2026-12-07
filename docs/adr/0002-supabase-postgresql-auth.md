# ADR 0002 — Supabase (PostgreSQL et Auth) comme base et gestion des comptes

**Statut :** acceptée

## Contexte

Les données sont relationnelles : un utilisateur a des activités, des projets, des synthèses ; une activité appartient à un projet et utilise plusieurs outils. Il faut aussi gérer des comptes (mots de passe, sessions, e-mails de réinitialisation) sans budget d'hébergement.

## Décision

Utiliser **Supabase** : une base **PostgreSQL** hébergée et **Supabase Auth** pour les comptes. Le schéma est versionné sous forme de migrations SQL (`supabase/migrations/`).

## Alternatives envisagées

| Option | Pourquoi elle n'a pas été retenue |
| --- | --- |
| Firebase (Firestore) | Base orientée documents : les relations (table de liaison activité-outil, cascades) y sont plus difficiles à garantir. |
| Serveur Node + PostgreSQL auto-hébergé | Plus de contrôle, mais un serveur à administrer et à sécuriser. |
| Authentification écrite à la main | Risqué : stockage des mots de passe, renouvellement des jetons, e-mails. |

## Conséquences

- Contraintes SQL, clés étrangères et cascades garanties par la base.
- Row Level Security disponible pour isoler les comptes (voir ADR 0008).
- Offre gratuite suffisante, mais service d'e-mail par défaut très limité (2 e-mails par heure) : un SMTP sera nécessaire en production réelle.
