-- Memoa : schéma de la base Supabase (PostgreSQL)
-- Migration initiale : appliquée par `supabase db push` (ou à coller dans Supabase > SQL Editor).
-- Chaque table est protégée par la Row Level Security : un utilisateur
-- ne voit et ne modifie que ses propres lignes.

create extension if not exists pgcrypto;

-- Profil (1 par compte Supabase Auth) ------------------------------------
create table if not exists public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  prenom text not null default '',
  nom text not null default '',
  statut text not null default 'alternant' check (statut in ('alternant', 'stagiaire')),
  formation text not null default '',
  entreprise text not null default '',
  poste text not null default '',
  tuteur text not null default '',
  tuteur_email text not null default '',
  rythme text not null default '',
  rappel_quotidien boolean not null default true,
  rappel_synthese boolean not null default true
);

-- Crée le profil automatiquement à l'inscription
create or replace function public.creer_profil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profils (id, email, prenom, nom, statut)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'prenom', ''),
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(new.raw_user_meta_data ->> 'statut', 'alternant')
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.creer_profil();

-- Projets ------------------------------------------------------------------
create table if not exists public.projets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nom text not null,
  description text not null default '',
  categorie text not null default 'developpement',
  avancement int not null default 0 check (avancement between 0 and 100),
  statut text not null default 'en_cours' check (statut in ('en_cours', 'termine')),
  modifie_le timestamptz not null default now()
);

-- Activités ----------------------------------------------------------------
create table if not exists public.activites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  projet_id uuid references public.projets (id) on delete set null,
  date date not null,
  titre text not null,
  description text not null default '',
  heure_debut time not null,
  heure_fin time not null,
  categorie text not null default 'developpement',
  check (heure_fin > heure_debut)
);
create index if not exists activites_user_date on public.activites (user_id, date);

-- Outils et table de liaison Activité_Outil --------------------------------
create table if not exists public.outils (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nom text not null,
  unique (user_id, nom)
);

create table if not exists public.activite_outil (
  activite_id uuid not null references public.activites (id) on delete cascade,
  outil_id uuid not null references public.outils (id) on delete cascade,
  primary key (activite_id, outil_id)
);

-- Synthèses ----------------------------------------------------------------
create table if not exists public.syntheses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type_periode text not null check (type_periode in ('jour', 'semaine', 'mois', 'annee')),
  date_debut date not null,
  date_fin date not null,
  contenu text not null default '',
  genere_le timestamptz not null default now()
);

-- Partages (liens en lecture seule pour le tuteur) --------------------------
create table if not exists public.partages (
  id uuid primary key default gen_random_uuid(),
  synthese_id uuid not null references public.syntheses (id) on delete cascade,
  jeton text not null unique,
  email_destinataire text not null default '',
  envoye_le timestamptz not null default now(),
  expire_le timestamptz not null default now() + interval '30 days'
);

-- Row Level Security --------------------------------------------------------
alter table public.profils enable row level security;
alter table public.projets enable row level security;
alter table public.activites enable row level security;
alter table public.outils enable row level security;
alter table public.activite_outil enable row level security;
alter table public.syntheses enable row level security;
alter table public.partages enable row level security;

drop policy if exists "profil perso" on public.profils;
create policy "profil perso" on public.profils
  for all using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "projets perso" on public.projets;
create policy "projets perso" on public.projets
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "activites perso" on public.activites;
create policy "activites perso" on public.activites
  for all using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (projet_id is null or exists (select 1 from public.projets p where p.id = projet_id and p.user_id = auth.uid()))
  );

drop policy if exists "outils perso" on public.outils;
create policy "outils perso" on public.outils
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "liaison perso" on public.activite_outil;
create policy "liaison perso" on public.activite_outil
  for all using (exists (select 1 from public.activites a where a.id = activite_id and a.user_id = auth.uid()))
  with check (
    exists (select 1 from public.activites a where a.id = activite_id and a.user_id = auth.uid())
    and exists (select 1 from public.outils o where o.id = outil_id and o.user_id = auth.uid())
  );

drop policy if exists "syntheses perso" on public.syntheses;
create policy "syntheses perso" on public.syntheses
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "partages perso" on public.partages;
create policy "partages perso" on public.partages
  for all using (exists (select 1 from public.syntheses s where s.id = synthese_id and s.user_id = auth.uid()))
  with check (exists (select 1 from public.syntheses s where s.id = synthese_id and s.user_id = auth.uid()));

-- Lecture publique d'un lien de partage (tuteur sans compte) ---------------
-- Ne renvoie que la synthèse liée au jeton, et seulement s'il n'a pas expiré.
create or replace function public.lire_partage(p_jeton text)
returns table (
  auteur text, entreprise text, type_periode text,
  date_debut date, date_fin date, contenu text, genere_le timestamptz
)
language sql security definer set search_path = public stable as $$
  select trim(pr.prenom || ' ' || pr.nom), pr.entreprise, s.type_periode,
         s.date_debut, s.date_fin, s.contenu, s.genere_le
  from public.partages p
  join public.syntheses s on s.id = p.synthese_id
  join public.profils pr on pr.id = s.user_id
  where p.jeton = p_jeton and p.expire_le > now();
$$;
grant execute on function public.lire_partage(text) to anon, authenticated;

-- Suppression du compte et de toutes ses données (cascade) ----------------
create or replace function public.supprimer_mon_compte() returns void
language sql security definer set search_path = public as $$
  delete from auth.users where id = auth.uid();
$$;
grant execute on function public.supprimer_mon_compte() to authenticated;
