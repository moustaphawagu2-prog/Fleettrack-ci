"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
import { poserPhoto } from "@/lib/upload";

const num = (v: FormDataEntryValue | null) => (v === null || v === "" ? null : Number(v));
const date = (v: FormDataEntryValue | null) => (v ? String(v) : null);

export async function creerCamion(_: { erreur?: string; ok?: string }, fd: FormData) {
  const roues = Number(fd.get("nombre_roues"));
  if (![6, 10, 12].includes(roues)) return { erreur: "Le nombre de roues doit être 6, 10 ou 12." };
  const marque = String(fd.get("marque_modele") || "").trim();
  if (!marque) return { erreur: "La marque / modèle est obligatoire." };
  const sb = await supabaseServeur();
  const { data: cree, error } = await sb.from("camions").insert({
    marque_modele: marque, categorie: String(fd.get("categorie") || "") || null,
    immatriculation: String(fd.get("immatriculation") || "").trim().toUpperCase() || null,
    nombre_roues: roues, ptac: num(fd.get("ptac")), capacite: num(fd.get("capacite")), km: num(fd.get("km")) ?? 0,
    consommation: num(fd.get("consommation")), tarif_jour: num(fd.get("tarif_jour")), tarif_voyage: num(fd.get("tarif_voyage")),
    tarif_km: num(fd.get("tarif_km")), tarif_tonne: num(fd.get("tarif_tonne")), tarif_mois: num(fd.get("tarif_mois")),
    assurance: date(fd.get("assurance")), visite_technique: date(fd.get("visite_technique")) }).select("id").single();
  if (error) return { erreur: error.code === "23505" ? "Cette immatriculation existe déjà." : error.message };
  const refus = await poserPhoto("camions", cree.id, fd.get("photo"));
  if (refus) return { erreur: "Camion ajouté, mais la photo est refusée : " + refus };
  await sb.rpc("log_audit", { p_action: "CAMION_CREE", p_detail: marque });
  revalidatePath("/parc/camions");
  return { ok: "Camion ajouté." };
}

export async function changerStatutCamion(fd: FormData) {
  const sb = await supabaseServeur();
  await sb.from("camions").update({ statut: String(fd.get("statut")) }).eq("id", String(fd.get("id")));
  await sb.rpc("log_audit", { p_action: "CAMION_STATUT", p_detail: `${fd.get("id")} -> ${fd.get("statut")}` });
  revalidatePath("/parc/camions");
}

export async function supprimerCamion(fd: FormData) {
  const sb = await supabaseServeur();   // la RLS n'autorise la suppression qu'à l'Admin
  const { error } = await sb.from("camions").delete().eq("id", String(fd.get("id")));
  if (!error) await sb.rpc("log_audit", { p_action: "CAMION_SUPPRIME", p_detail: String(fd.get("id")) });
  revalidatePath("/parc/camions");
}

export async function changerPhotoCamion(_: { erreur?: string; ok?: string }, fd: FormData) {
  const refus = await poserPhoto("camions", String(fd.get("id")), fd.get("photo"));
  if (refus) return { erreur: refus };
  revalidatePath("/parc/camions"); return { ok: "Photo enregistrée." };
}
