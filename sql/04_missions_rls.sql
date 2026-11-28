-- FleetTrack CI — Étape 4 : droits chauffeur sur ses missions (après 01 à 03)
create policy missions_chauffeur_maj on missions for update
  using (chauffeur_id = mon_chauffeur_id()) with check (chauffeur_id = mon_chauffeur_id());
create policy reservations_chauffeur on reservations for select
  using (id in (select reservation_id from missions where chauffeur_id = mon_chauffeur_id()));
create policy reservations_compta on reservations for select using (est_role('comptable'));
create policy engins_compta on engins for select using (est_role('comptable'));
