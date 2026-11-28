-- FleetTrack CI — Étape 5 : suivi GPS via l'application du chauffeur (après 01 à 04)
alter table reservations add column if not exists arrivee_lat double precision, add column if not exists arrivee_lng double precision;

create table positions_gps (
  id bigint generated always as identity primary key,
  mission_id uuid not null references missions(id) on delete cascade,
  camion_id uuid references camions(id),
  chauffeur_id uuid references chauffeurs(id),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  precision_m real, vitesse_kmh real,
  created_at timestamptz not null default now());
create index on positions_gps (mission_id, created_at desc);
alter table positions_gps enable row level security;

-- le chauffeur n'écrit que pour SA mission EN COURS
create policy gps_chauffeur_ins on positions_gps for insert with check (
  chauffeur_id = mon_chauffeur_id()
  and mission_id in (select id from missions where chauffeur_id = mon_chauffeur_id() and statut = 'en_cours'));
create policy gps_staff on positions_gps for select using (est_role('admin','gestionnaire'));
create policy gps_admin_suppr on positions_gps for delete using (est_role('admin'));

create view dernieres_positions with (security_invoker = true) as
  select distinct on (mission_id) id, mission_id, camion_id, chauffeur_id, latitude, longitude, precision_m, vitesse_kmh, created_at
  from positions_gps order by mission_id, created_at desc;

-- Conservation limitée : à planifier chaque nuit (Supabase > Database > Cron) : select purger_positions();
create or replace function purger_positions() returns void language sql security definer set search_path = public as
$$ delete from positions_gps where created_at < now() - interval '30 days' $$;
