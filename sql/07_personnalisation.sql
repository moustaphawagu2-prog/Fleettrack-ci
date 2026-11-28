-- FleetTrack CI — Étape 7 : personnalisation par le client (logo, cachet, photos, témoignages) (après 01 à 06)
insert into storage.buckets (id, name, public) values ('assets', 'assets', true) on conflict (id) do nothing;
alter table engins  add column if not exists photo_url text;
alter table camions add column if not exists photo_url text;

create table temoignages (
  id uuid primary key default gen_random_uuid(),
  auteur text not null, fonction text, entreprise text, texte text not null,
  note int not null default 5 check (note between 1 and 5),
  publie boolean not null default false, created_at timestamptz default now());
alter table temoignages enable row level security;
create policy temoignages_public on temoignages for select using (publie);
create policy temoignages_admin on temoignages for all using (est_role('admin')) with check (est_role('admin'));

-- Informations publiques de l'entreprise (page d'accueil, connexion) : sans RCCM, NCC ni banque
create view entreprise_publique as select nom, slogan, logo_url, adresse, telephone, email, site from entreprises limit 1;
grant select on entreprise_publique to anon, authenticated;
