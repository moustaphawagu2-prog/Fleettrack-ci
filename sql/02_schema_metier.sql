-- FleetTrack CI — Étape 2 : parc, clients, chauffeurs, devis, factures, contrats (après 01)
create type statut_materiel as enum ('disponible','loue','maintenance','hors_service');
create type niveau_fidelite as enum ('or','platine','diamant');

create table clients (
  id uuid primary key default gen_random_uuid(), user_id uuid references users(id),
  raison_sociale text not null, rccm text, ncc text, adresse text, telephone_whatsapp text, email text,
  niveau_fidelite niveau_fidelite not null default 'or', interlocuteur_dedie text, created_at timestamptz default now());
create table chauffeurs (
  id uuid primary key default gen_random_uuid(), user_id uuid references users(id),
  nom text not null, telephone text, permis_numero text, permis_expiration date, statut text default 'actif');
create table camions (
  id uuid primary key default gen_random_uuid(), categorie text, marque_modele text not null,
  immatriculation text unique, ptac numeric, capacite numeric, km numeric default 0, consommation numeric,
  nombre_roues int not null check (nombre_roues in (6,10,12)),
  tarif_jour numeric, tarif_voyage numeric, tarif_km numeric, tarif_tonne numeric, tarif_mois numeric,
  statut statut_materiel default 'disponible', assurance date, visite_technique date,
  chauffeur_id uuid references chauffeurs(id));
create table engins (
  id uuid primary key default gen_random_uuid(), categorie text, marque_modele text not null,
  immatriculation text, numero_serie text, compteur numeric default 0, unite text check (unite in ('heures','km')),
  tarif_jour numeric, tarif_mois numeric, statut statut_materiel default 'disponible',
  assurance date, visite_technique date, chauffeur_id uuid references chauffeurs(id));
create table reservations (
  id uuid primary key default gen_random_uuid(), client_id uuid references clients(id),
  camion_id uuid references camions(id), engin_id uuid references engins(id),
  date_debut date, date_fin date, chantier text, depart text, arrivee text, materiau text,
  tonnes numeric, voyages int, roues_souhaitees int, statut text default 'en_attente');
create table missions (
  id uuid primary key default gen_random_uuid(), reservation_id uuid references reservations(id),
  chauffeur_id uuid references chauffeurs(id), carburant_depart numeric, carburant_retour numeric,
  km_depart numeric, km_retour numeric, heures_depart numeric, heures_retour numeric,
  etat_depart text, etat_retour text, signature text, statut text default 'planifiee');
create table devis (
  id uuid primary key default gen_random_uuid(), numero text unique not null, client_id uuid references clients(id),
  lignes jsonb not null default '[]', sous_total numeric, remise numeric default 0, tva_18 boolean default true,
  total numeric, total_en_lettres text, validite_jours int default 15, statut text default 'brouillon', signature text,
  created_at timestamptz default now());
create table factures (
  id uuid primary key default gen_random_uuid(), numero text unique not null,
  type text check (type in ('proforma','definitive')) default 'proforma', devis_id uuid references devis(id),
  client_id uuid references clients(id), lignes jsonb not null default '[]', frais_mobilisation numeric default 0,
  avec_carburant boolean default false, remise numeric default 0, tva_18 boolean default true,
  sous_total numeric, tva numeric, total numeric, total_en_lettres text, statut text default 'emise', echeance date,
  created_at timestamptz default now());
create table contrats (
  id uuid primary key default gen_random_uuid(), numero text unique not null, facture_id uuid references factures(id),
  loueur text, locataire text, materiel text, chantier text, duree text, tarifs text, modalites text,
  clauses jsonb default '[]', signatures jsonb default '[]', created_at timestamptz default now());
create table demandes_location (
  id uuid primary key default gen_random_uuid(), client_id uuid references clients(id), besoin text,
  dates text, chantier text, roues_souhaitees int, statut text default 'nouvelle', created_at timestamptz default now());

-- Accès par niveau : gestionnaire/admin = parc & clients ; comptable/admin = documents financiers
create or replace function est_role(variadic r role_utilisateur[]) returns boolean
language sql stable security definer set search_path = public as $$ select role_courant() = any(r) $$;
create or replace function mon_client_id() returns uuid language sql stable security definer set search_path = public as
$$ select id from clients where user_id = auth.uid() $$;
create or replace function mon_chauffeur_id() returns uuid language sql stable security definer set search_path = public as
$$ select id from chauffeurs where user_id = auth.uid() $$;

do $$ declare t text; begin
  foreach t in array array['clients','chauffeurs','camions','engins','reservations','missions','devis','factures','contrats','demandes_location'] loop
    execute format('alter table %I enable row level security', t); end loop; end $$;

-- parc / clients / chauffeurs / réservations / missions : admin + gestionnaire (pas de suppression pour gestionnaire)
do $$ declare t text; begin
  foreach t in array array['clients','chauffeurs','camions','engins','reservations','missions'] loop
    execute format('create policy %1$s_staff_lire on %1$I for select using (est_role(''admin'',''gestionnaire''))', t);
    execute format('create policy %1$s_staff_ecrire on %1$I for insert with check (est_role(''admin'',''gestionnaire''))', t);
    execute format('create policy %1$s_staff_maj on %1$I for update using (est_role(''admin'',''gestionnaire''))', t);
    execute format('create policy %1$s_admin_suppr on %1$I for delete using (est_role(''admin''))', t); end loop; end $$;
-- comptable : lecture du parc et des clients
create policy camions_compta on camions for select using (est_role('comptable'));
create policy clients_compta on clients for select using (est_role('comptable'));
-- documents financiers : admin + comptable (création/modif), gestionnaire en lecture
do $$ declare t text; begin
  foreach t in array array['devis','factures','contrats'] loop
    execute format('create policy %1$s_fin_tout on %1$I for all using (est_role(''admin'',''comptable'')) with check (est_role(''admin'',''comptable''))', t);
    execute format('create policy %1$s_gest_lire on %1$I for select using (est_role(''gestionnaire''))', t); end loop; end $$;
-- chauffeur : SES missions ; client : SES factures / demandes
create policy missions_chauffeur on missions for select using (chauffeur_id = mon_chauffeur_id());
create policy camions_chauffeur on camions for select using (chauffeur_id = mon_chauffeur_id());
create policy factures_client on factures for select using (client_id = mon_client_id());
create policy contrats_client on contrats for select using (facture_id in (select id from factures where client_id = mon_client_id()));
create policy demandes_client_lire on demandes_location for select using (client_id = mon_client_id());
create policy demandes_client_creer on demandes_location for insert with check (client_id = mon_client_id());
create policy demandes_staff on demandes_location for all using (est_role('admin','gestionnaire'));
