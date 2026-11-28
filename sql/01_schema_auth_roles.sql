-- FleetTrack CI — Étape 1 : BDD + Auth + Rôles + Utilisateurs
-- À exécuter dans Supabase > SQL Editor (une seule fois)

create extension if not exists pgcrypto;

-- ───────── Rôles (niveau 1 à 5) ─────────
create type role_utilisateur as enum ('client','chauffeur','comptable','gestionnaire','admin');

create or replace function niveau_du_role(r role_utilisateur) returns int
language sql immutable as $$
  select case r when 'client' then 1 when 'chauffeur' then 2
    when 'comptable' then 3 when 'gestionnaire' then 4 when 'admin' then 5 end
$$;

-- ───────── Profils (liés à Supabase Auth : email + mot de passe hashé) ─────────
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  nom text not null,
  email text unique not null,
  pin_hash text not null,                       -- jamais en clair
  role role_utilisateur not null default 'gestionnaire',
  niveau_securite int generated always as (niveau_du_role(role)) stored,
  telephone text,
  actif boolean not null default true,
  pin_echecs int not null default 0,
  bloque_jusqua timestamptz,
  pin_a_changer boolean not null default true,
  dernier_acces timestamptz,
  created_by_admin_id uuid references public.users(id),
  created_at timestamptz not null default now()
);

create table public.entreprises (
  id uuid primary key default gen_random_uuid(),
  nom text not null, slogan text, adresse text, telephone text, email text,
  site text, rccm text, ncc text, banque text, logo_url text, cachet_url text,
  updated_at timestamptz default now()
);

create table public.journal_audit (
  id bigint generated always as identity primary key,
  acteur_id uuid, acteur_nom text, action text not null, detail text,
  ip text, date timestamptz not null default now()
);

create table public.demandes_demo (
  id uuid primary key default gen_random_uuid(),
  entreprise text not null, telephone text not null, besoin text,
  date_souhaitee date, statut text not null default 'nouvelle',
  created_at timestamptz default now()
);

-- ───────── Fonctions utilitaires (SECURITY DEFINER) ─────────
create or replace function public.role_courant() returns role_utilisateur
language sql stable security definer set search_path = public as $$
  select role from public.users where id = auth.uid() and actif
$$;

create or replace function public.log_audit(p_action text, p_detail text default null, p_ip text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into journal_audit(acteur_id, acteur_nom, action, detail, ip)
  values (auth.uid(), (select nom from users where id = auth.uid()), p_action, p_detail, p_ip);
end $$;

-- Vérification du PIN : 3 échecs => blocage 30 s, tout est journalisé
create or replace function public.verifier_pin(p_pin text) returns text
language plpgsql security definer set search_path = public as $$
declare u users%rowtype;
begin
  select * into u from users where id = auth.uid();
  if not found or not u.actif then
    perform log_audit('CONNEXION_REFUSEE','Compte inexistant ou désactivé'); return 'refuse';
  end if;
  if u.bloque_jusqua is not null and u.bloque_jusqua > now() then return 'bloque'; end if;
  if u.pin_hash = crypt(p_pin, u.pin_hash) then
    update users set pin_echecs = 0, bloque_jusqua = null, dernier_acces = now() where id = u.id;
    perform log_audit('CONNEXION_REUSSIE');
    return case when u.pin_a_changer then 'changer_pin' else 'ok' end;
  end if;
  update users set
    bloque_jusqua = case when pin_echecs + 1 >= 3 then now() + interval '30 seconds' end,
    pin_echecs = case when pin_echecs + 1 >= 3 then 0 else pin_echecs + 1 end
  where id = u.id;
  perform log_audit('PIN_INCORRECT');
  return 'incorrect';
end $$;

create or replace function public.changer_mon_pin(p_nouveau text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_nouveau !~ '^[0-9]{4}$' then raise exception 'Le PIN doit contenir 4 chiffres'; end if;
  update users set pin_hash = crypt(p_nouveau, gen_salt('bf')), pin_a_changer = false where id = auth.uid();
  perform log_audit('PIN_CHANGE');
end $$;

-- Seul l'admin crée un utilisateur, jamais d'un niveau supérieur ou égal... (admin = niveau 5, seule exception)
create or replace function public.creer_profil(p_id uuid, p_nom text, p_email text, p_pin text,
  p_role role_utilisateur, p_tel text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if role_courant() is distinct from 'admin' then raise exception 'Réservé à l''administrateur'; end if;
  if p_pin !~ '^[0-9]{4}$' then raise exception 'Le PIN doit contenir 4 chiffres'; end if;
  insert into users(id, nom, email, pin_hash, role, telephone, created_by_admin_id)
  values (p_id, p_nom, p_email, crypt(p_pin, gen_salt('bf')), p_role, p_tel, auth.uid());
  perform log_audit('UTILISATEUR_CREE', p_email || ' / ' || p_role);
end $$;

-- ───────── RLS ─────────
alter table users enable row level security;
alter table entreprises enable row level security;
alter table journal_audit enable row level security;
alter table demandes_demo enable row level security;

create policy users_lecture_soi on users for select using (id = auth.uid());
create policy users_admin_tout on users for all using (role_courant() = 'admin') with check (role_courant() = 'admin');

create policy entreprise_lecture on entreprises for select using (auth.uid() is not null);
create policy entreprise_admin on entreprises for all using (role_courant() = 'admin') with check (role_courant() = 'admin');

create policy audit_admin on journal_audit for select using (role_courant() = 'admin');
-- les insertions passent uniquement par log_audit()

create policy demo_publique on demandes_demo for insert with check (true);
create policy demo_staff on demandes_demo for select using (role_courant() in ('admin','gestionnaire'));
create policy demo_admin_maj on demandes_demo for update using (role_courant() = 'admin');

-- ───────── Seed : UN SEUL compte au départ ─────────
-- 1) Supabase > Authentication > Users > Add user : admin@fleettrack.ci (mot de passe fort)
-- 2) Puis exécuter (remplacer l'UUID par celui de l'utilisateur créé) :
-- insert into public.users(id, nom, email, pin_hash, role)
-- values ('UUID_ADMIN', 'Moustapha Wague', 'admin@fleettrack.ci', crypt('1234', gen_salt('bf')), 'admin');
-- insert into public.entreprises(nom, slogan) values ('FleetTrack CI', 'Gestion de Location d''Engins');
