"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
type Etat = { erreur?: string; ok?: string };
const t = (fd: FormData, k: string) => String(fd.get(k) || "").trim() || null;
const n = (fd: FormData, k: string) => (fd.get(k) ? Number(fd.get(k)) : null);

export async function creerReservation(_: Etat, fd: FormData): Promise<Etat> {
  const client_id = t(fd, "client_id"), camion_id = t(fd, "camion_id"), debut = t(fd, "date_debut"), fin = t(fd, "date_fin");
  if (!client_id || !camion_id || !debut || !fin) return { erreur: "Client, camion et dates sont obligatoires." };
  if (fin < debut) return { erreur: "La date de fin doit être après la date de début." };
  const sb = await supabaseServeur();
  const { data: conflit } = await sb.from("reservations").select("id").eq("camion_id", camion_id).neq("statut", "annulee")
    .lte("date_debut", fin).gte("date_fin", debut).limit(1);
  if (conflit?.length) return { erreur: "Ce camion est déjà réservé sur cette période." };
  const { error } = await sb.from("reservations").insert({ client_id, camion_id, date_debut: debut, date_fin: fin, chantier: t(fd, "chantier"),
    depart: t(fd, "depart"), arrivee: t(fd, "arrivee"), arrivee_lat: n(fd, "arrivee_lat"), arrivee_lng: n(fd, "arrivee_lng"), materiau: t(fd, "materiau"), tonnes: n(fd, "tonnes"), voyages: n(fd, "voyages"), roues_souhaitees: n(fd, "roues_souhaitees") });
  if (error) return { erreur: error.message };
  await sb.rpc("log_audit", { p_action: "RESERVATION_CREEE", p_detail: `${camion_id} ${debut} -> ${fin}` });
  revalidatePath("/reservations"); return { ok: "Réservation enregistrée." };
}
export async function changerStatutReservation(fd: FormData) {
  const statut = String(fd.get("statut"));
  if (!["confirmee", "annulee"].includes(statut)) return;
  const sb = await supabaseServeur();
  await sb.from("reservations").update({ statut }).eq("id", String(fd.get("id")));
  await sb.rpc("log_audit", { p_action: "RESERVATION_" + statut.toUpperCase(), p_detail: String(fd.get("id")) });
  revalidatePath("/reservations");
}
export async function creerMission(fd: FormData) {
  const reservation_id = String(fd.get("reservation_id")), chauffeur_id = String(fd.get("chauffeur_id"));
  if (!chauffeur_id) return;
  const sb = await supabaseServeur();
  const { data: r } = await sb.from("reservations").select("camion_id").eq("id", reservation_id).single();
  const { error } = await sb.from("missions").insert({ reservation_id, chauffeur_id });
  if (error || !r) return;
  await sb.from("reservations").update({ statut: "confirmee" }).eq("id", reservation_id);
  if (r.camion_id) await sb.from("camions").update({ chauffeur_id }).eq("id", r.camion_id);
  await sb.rpc("log_audit", { p_action: "MISSION_CREEE", p_detail: reservation_id });
  revalidatePath("/reservations");
}

export async function traiterDemandeLocation(fd: FormData) {
  const sb = await supabaseServeur();
  await sb.from("demandes_location").update({ statut: "traitee" }).eq("id", String(fd.get("id")));
  await sb.rpc("log_audit", { p_action: "DEMANDE_LOCATION_TRAITEE", p_detail: String(fd.get("id")) });
  revalidatePath("/reservations");
}
