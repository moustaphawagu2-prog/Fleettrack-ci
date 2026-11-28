-- FleetTrack CI — Étape 3 : droits complémentaires (après 01 et 02)
create policy clients_self on clients for select using (user_id = auth.uid());
create policy chauffeur_self on chauffeurs for select using (user_id = auth.uid());
create policy chauffeurs_compta on chauffeurs for select using (est_role('comptable'));
