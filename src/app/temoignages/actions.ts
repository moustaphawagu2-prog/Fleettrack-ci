"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
const t = (fd: FormData, k: string, max = 500) => String(fd.get(k) || "").trim().slice(0, max) || null;
export async function creerTemoignage(_: { erreur?: string; ok?: string }, fd: FormData) {
  const auteur = t(fd, "auteur", 100), texte = t(fd, "texte", 600), note = Number(fd.get("note"));
  if (!auteur || !texte) return { erreur: "L'auteur et le texte sont obligatoires." };
  if (!(note >= 1 && note <= 5)) return { erreur: "La note doit être comprise entre 1 et 5." };
  if (fd.get("accord") !== "on") return { erreur: "Confirmez que l'auteur a donné son accord pour publier son avis." };
  const sb = await supabaseServeur();
  const { error } = await sb.from("temoignages").insert({ auteur, fonction: t(fd, "fonction", 100), entreprise: t(fd, "entreprise", 100), texte, note, publie: fd.get("publie") === "on" });
  if (error) return { erreur: error.code === "42501" ? "Réservé à l'administrateur." : error.message };
  await sb.rpc("log_audit", { p_action: "TEMOIGNAGE_CREE", p_detail: auteur });
  revalidatePath("/temoignages"); revalidatePath("/"); return { ok: "Témoignage enregistré." };
}
export async function basculerPublication(fd: FormData) {
  const sb = await supabaseServeur();
  await sb.from("temoignages").update({ publie: fd.get("publie") !== "true" }).eq("id", String(fd.get("id")));
  revalidatePath("/temoignages"); revalidatePath("/");
}
export async function supprimerTemoignage(fd: FormData) {
  const sb = await supabaseServeur();
  await sb.from("temoignages").delete().eq("id", String(fd.get("id")));
  await sb.rpc("log_audit", { p_action: "TEMOIGNAGE_SUPPRIME", p_detail: String(fd.get("id")) });
  revalidatePath("/temoignages"); revalidatePath("/");
}
