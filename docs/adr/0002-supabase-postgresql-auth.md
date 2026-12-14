# ADR 0002 — Supabase pour la base de données et les comptes

**Statut :** acceptée

## Le problème

Les données sont reliées entre elles (un utilisateur a des activités, une activité a des outils…). Il fallait aussi gérer des comptes, sans budget.

## La décision

Utiliser **Supabase** : une base **PostgreSQL** hébergée et **Supabase Auth** pour les comptes. Les tables sont décrites dans des fichiers SQL (`supabase/migrations/`).

## Pourquoi pas autre chose ?

- **Firebase** : base orientée documents, moins adaptée aux données reliées.
- **Un serveur à moi** : un serveur à installer et à sécuriser.
- **Gérer les comptes à la main** : risqué (mots de passe, sessions).

## Conséquences

- La base garantit les liens entre les tables et les suppressions en cascade.
- La sécurité par ligne (RLS) est disponible (voir ADR 0008).
- L'offre gratuite n'envoie que 2 e-mails par heure.
