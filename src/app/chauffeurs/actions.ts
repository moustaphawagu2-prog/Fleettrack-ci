"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
const t = (fd: FormData, k: string) => String(fd.get(k) || "").trim() || null;
export async function creerChauffeur(_: { erreur?: string; ok?: string }, fd: FormData) {
  const nom = t(fd, "nom");
  if (!nom) return { erreur: "Le nom est obligatoire." };
  const sb = await supabaseServeur();
  const { error } = await sb.from("chauffeurs").insert({ nom, telephone: t(fd, "telephone"), permis_numero: t(fd, "permis_numero"), permis_expiration: t(fd, "permis_expiration") });
  if (error) return { erreur: error.message };
  await sb.rpc("log_audit", { p_action: "CHAUFFEUR_CREE", p_detail: nom });
  revalidatePath("/chauffeurs"); return { ok: "Chauffeur ajouté." };
}
export async function supprimerChauffeur(fd: FormData) {
  const sb = await supabaseServeur();
  const { error } = await sb.from("chauffeurs").delete().eq("id", String(fd.get("id")));
  if (!error) await sb.rpc("log_audit", { p_action: "CHAUFFEUR_SUPPRIME", p_detail: String(fd.get("id")) });
  revalidatePath("/chauffeurs");
}
