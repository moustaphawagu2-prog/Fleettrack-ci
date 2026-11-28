"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur, supabaseAdmin } from "@/lib/supabase/server";

async function maMission(id: string) {
  const sb = await supabaseServeur();   // la RLS ne renvoie que les missions du chauffeur connecté
  const { data } = await sb.from("missions").select("id, statut, km_depart, reservations(camion_id)").eq("id", id).maybeSingle();
  return { sb, m: data as { id: string; statut: string; km_depart: number | null; reservations: { camion_id: string | null } | null } | null };
}
export async function demarrerMission(fd: FormData) {
  const { sb, m } = await maMission(String(fd.get("id")));
  const carb = Number(fd.get("carburant")), km = Number(fd.get("km")), signature = String(fd.get("signature") || "").trim();
  if (!m || m.statut !== "planifiee" || !(carb >= 0 && carb <= 100) || !(km >= 0) || !signature) return;
  await sb.from("missions").update({ carburant_depart: carb, km_depart: km, etat_depart: String(fd.get("etat") || ""), signature, statut: "en_cours" }).eq("id", m.id);
  if (m.reservations?.camion_id) await supabaseAdmin().from("camions").update({ statut: "loue" }).eq("id", m.reservations.camion_id);
  await sb.rpc("log_audit", { p_action: "MISSION_DEPART", p_detail: m.id });
  revalidatePath("/mes-missions");
}
export async function terminerMission(fd: FormData) {
  const { sb, m } = await maMission(String(fd.get("id")));
  const carb = Number(fd.get("carburant")), km = Number(fd.get("km"));
  if (!m || m.statut !== "en_cours" || !(carb >= 0 && carb <= 100) || !(km >= (m.km_depart ?? 0))) return;
  await sb.from("missions").update({ carburant_retour: carb, km_retour: km, etat_retour: String(fd.get("etat") || ""), statut: "terminee" }).eq("id", m.id);
  const adm = supabaseAdmin(), cid = m.reservations?.camion_id;
  if (cid) await adm.from("camions").update({ statut: "disponible", km }).eq("id", cid);
  const { data: mi } = await sb.from("missions").select("reservation_id").eq("id", m.id).single();
  if (mi) await adm.from("reservations").update({ statut: "terminee" }).eq("id", mi.reservation_id);
  await sb.rpc("log_audit", { p_action: "MISSION_RETOUR", p_detail: m.id });
  revalidatePath("/mes-missions");
}

export async function envoyerPosition(missionId: string, lat: number, lng: number, precision: number | null, vitesse: number | null) {
  if (!(lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180)) return { erreur: "Position invalide." };
  const { sb, m } = await maMission(missionId);
  if (!m || m.statut !== "en_cours") return { erreur: "La mission n'est pas en cours." };
  const { data: ch } = await sb.from("chauffeurs").select("id").maybeSingle();
  const { error } = await sb.from("positions_gps").insert({ mission_id: m.id, camion_id: m.reservations?.camion_id ?? null, chauffeur_id: ch?.id,
    latitude: lat, longitude: lng, precision_m: precision, vitesse_kmh: vitesse != null ? Math.round(vitesse * 3.6) : null });
  return error ? { erreur: "Position non enregistrée." } : { ok: true as const };
}
