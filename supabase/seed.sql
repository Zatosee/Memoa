-- Données d'exemple pour le Supabase LOCAL uniquement (`npm run db:reset`).
-- Ce fichier n'est jamais appliqué au projet en ligne par `supabase db push`.
--
-- Compte de démonstration : demo@memoa.local / memoa1234

do $$
declare
  v_user uuid := '00000000-0000-4000-8000-000000000001';
  v_site uuid;
  v_api uuid;
  v_lundi date := date_trunc('week', current_date)::date;
  v_act uuid;
begin
  -- Compte Supabase Auth (le déclencheur creer_profil crée la ligne de profil)
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  ) values (
    '00000000-0000-0000-0000-000000000000', v_user, 'authenticated', 'authenticated',
    'demo@memoa.local', extensions.crypt('memoa1234', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}',
    '{"prenom":"Steve","nom":"Saissac","statut":"alternant"}',
    now(), now(), '', '', '', ''
  );

  insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  values (
    gen_random_uuid(), v_user, v_user::text, 'email',
    jsonb_build_object('sub', v_user::text, 'email', 'demo@memoa.local', 'email_verified', true),
    now(), now(), now()
  );

  update public.profils set
    formation = 'BUT Informatique',
    entreprise = 'Entreprise Exemple',
    poste = 'Développeur web en alternance',
    tuteur = 'Camille Martin',
    tuteur_email = 'tuteur@exemple.fr',
    rythme = '3 jours entreprise / 2 jours école'
  where id = v_user;

  insert into public.projets (user_id, nom, description, categorie, avancement, statut)
  values (v_user, 'Refonte du site vitrine', 'Nouvelle maquette et intégration responsive.', 'developpement', 60, 'en_cours')
  returning id into v_site;

  insert into public.projets (user_id, nom, description, categorie, avancement, statut)
  values (v_user, 'API interne de réservation', 'Routes REST et documentation.', 'developpement', 25, 'en_cours')
  returning id into v_api;

  insert into public.outils (user_id, nom)
  values (v_user, 'VS Code'), (v_user, 'Git'), (v_user, 'Figma'), (v_user, 'PostgreSQL');

  insert into public.activites (user_id, projet_id, date, titre, description, heure_debut, heure_fin, categorie)
  values (v_user, v_site, v_lundi, 'Intégration de la page d''accueil', 'Mise en page responsive à partir de la maquette.', '09:00', '12:00', 'developpement')
  returning id into v_act;
  insert into public.activite_outil (activite_id, outil_id)
  select v_act, id from public.outils where user_id = v_user and nom in ('VS Code', 'Git', 'Figma');

  insert into public.activites (user_id, projet_id, date, titre, description, heure_debut, heure_fin, categorie)
  values (v_user, null, v_lundi, 'Point d''équipe hebdomadaire', 'Répartition des tâches de la semaine.', '14:00', '15:00', 'reunion');

  insert into public.activites (user_id, projet_id, date, titre, description, heure_debut, heure_fin, categorie)
  values (v_user, v_api, v_lundi + 1, 'Modélisation de la base', 'Tables réservations et créneaux, premières requêtes.', '09:30', '12:30', 'developpement')
  returning id into v_act;
  insert into public.activite_outil (activite_id, outil_id)
  select v_act, id from public.outils where user_id = v_user and nom in ('PostgreSQL', 'VS Code');

  insert into public.activites (user_id, projet_id, date, titre, description, heure_debut, heure_fin, categorie)
  values (v_user, v_api, v_lundi + 1, 'Rédaction de la documentation des routes', '', '14:00', '16:30', 'documentation');

  insert into public.activites (user_id, projet_id, date, titre, description, heure_debut, heure_fin, categorie)
  values (v_user, null, v_lundi - 3, 'Assistance utilisateurs', 'Résolution de deux tickets sur l''intranet.', '10:00', '11:30', 'support');
end $$;
