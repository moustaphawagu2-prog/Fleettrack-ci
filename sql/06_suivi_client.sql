-- FleetTrack CI — Étape 6 : suivi côté client (après 01 à 05)
-- Fonction qui ne renvoie au client QUE ses camions en mission (pas de nom de chauffeur, pas de données internes)
create or replace function suivi_client() returns table (
  mission_id uuid, camion text, immatriculation text, nombre_roues int, chantier text, depart text, arrivee text,
  arrivee_lat double precision, arrivee_lng double precision, latitude double precision, longitude double precision,
  vitesse_kmh real, position_at timestamptz)
language sql stable security definer set search_path = public as $$
  select m.id, c.marque_modele, c.immatriculation, c.nombre_roues, r.chantier, r.depart, r.arrivee, r.arrivee_lat, r.arrivee_lng,
         p.latitude, p.longitude, p.vitesse_kmh, p.created_at
  from missions m
  join reservations r on r.id = m.reservation_id
  join camions c on c.id = r.camion_id
  left join lateral (select * from positions_gps g where g.mission_id = m.id order by g.created_at desc limit 1) p on true
  where r.client_id = mon_client_id() and m.statut = 'en_cours'
$$;
revoke execute on function suivi_client() from public, anon;
grant execute on function suivi_client() to authenticated;
