# Installation et mise en ligne

## Lancer le projet en local

Il faut Node.js 20 ou plus récent.

```bash
npm install
npm run dev
```

Le site et l'API s'ouvrent sur http://localhost:5173.

Sans configuration, c'est le **mode démo** : les données restent dans le navigateur.

## Brancher Supabase

1. Créer un projet gratuit sur https://supabase.com.
2. Créer les tables : dans **SQL Editor**, coller le contenu de `supabase/migrations/20261202000000_schema_table_creation.sql` et cliquer sur **Run**.
   (Autre possibilité : `npx supabase link` puis `npm run db:push`.)
3. Copier `.env.example` en `.env`, puis renseigner :
   - `VITE_SUPABASE_URL` : l'adresse du projet ;
   - `VITE_SUPABASE_ANON_KEY` : la clé publique (`anon` ou `publishable`).
4. Dans Supabase > Authentication > URL Configuration, mettre l'adresse du site en **Site URL**.
5. Relancer `npm run dev`.

Ne jamais utiliser la clé `service_role` (ou `secret`) dans ce projet.

## Mettre en ligne sur Vercel

1. Pousser le projet sur GitHub.
2. L'importer dans Vercel (Vite est détecté tout seul).
3. Ajouter `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans Settings > Environment Variables.
4. Déployer, puis ajouter l'adresse Vercel dans Supabase (étape 4 ci-dessus).

Ensuite, chaque push sur `main` remet le site en ligne automatiquement. Pour vérifier : `https://<site>/api/health` doit répondre `{"status":"ok","supabase":true}`.

## Dépannage

| Problème | Solution |
| --- | --- |
| Le site en ligne est en mode démo | Une variable `VITE_SUPABASE_*` manque ou est mal écrite dans Vercel : la corriger puis **redéployer** |
| Aucun e-mail de confirmation reçu | Supabase n'envoie que 2 e-mails par heure : désactiver **Confirm email** dans Authentication, ou brancher un service d'e-mail |
| Le lien reçu par e-mail renvoie vers `localhost` | Renseigner la **Site URL** dans Supabase |
| Connexion refusée avec le bon mot de passe | L'adresse e-mail n'est pas confirmée |
