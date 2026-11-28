"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
import { poserPhoto } from "@/lib/upload";
const num = (v: FormDataEntryValue | null) => (v === null || v === "" ? null : Number(v));
const date = (v: FormDataEntryValue | null) => (v ? String(v) : null);

export async function creerEngin(_: { erreur?: string; ok?: string }, fd: FormData) {
  const marque = String(fd.get("marque_modele") || "").trim();
  const unite = String(fd.get("unite") || "");
  if (!marque) return { erreur: "La marque / modèle est obligatoire." };
  if (!["heures", "km"].includes(unite)) return { erreur: "Choisissez l'unité du compteur (heures ou km)." };
  const sb = await supabaseServeur();
  const { data: cree, error } = await sb.from("engins").insert({ marque_modele: marque, categorie: String(fd.get("categorie") || "") || null,
    immatriculation: String(fd.get("immatriculation") || "").trim().toUpperCase() || null,
    numero_serie: String(fd.get("numero_serie") || "") || null, compteur: num(fd.get("compteur")) ?? 0, unite,
    tarif_jour: num(fd.get("tarif_jour")), tarif_mois: num(fd.get("tarif_mois")),
    assurance: date(fd.get("assurance")), visite_technique: date(fd.get("visite_technique")) }).select("id").single();
  if (error) return { erreur: error.message };
  const refus = await poserPhoto("engins", cree.id, fd.get("photo"));
  if (refus) return { erreur: "Engin ajouté, mais la photo est refusée : " + refus };
  await sb.rpc("log_audit", { p_action: "ENGIN_CREE", p_detail: marque });
  revalidatePath("/parc/engins");
  return { ok: "Engin ajouté." };
}
export async function changerStatutEngin(fd: FormData) {
  const sb = await supabaseServeur();
  await sb.from("engins").update({ statut: String(fd.get("statut")) }).eq("id", String(fd.get("id")));
  revalidatePath("/parc/engins");
}
export async function supprimerEngin(fd: FormData) {
  const sb = await supabaseServeur();
  const { error } = await sb.from("engins").delete().eq("id", String(fd.get("id")));
  if (!error) await sb.rpc("log_audit", { p_action: "ENGIN_SUPPRIME", p_detail: String(fd.get("id")) });
  revalidatePath("/parc/engins");
}

export async function changerPhotoEngin(_: { erreur?: string; ok?: string }, fd: FormData) {
  const refus = await poserPhoto("engins", String(fd.get("id")), fd.get("photo"));
  if (refus) return { erreur: refus };
  revalidatePath("/parc/engins"); return { ok: "Photo enregistrée." };
}
