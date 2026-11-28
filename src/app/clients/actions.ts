"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
const t = (fd: FormData, k: string) => String(fd.get(k) || "").trim() || null;
export async function creerClient(_: { erreur?: string; ok?: string }, fd: FormData) {
  const raison = t(fd, "raison_sociale");
  if (!raison) return { erreur: "La raison sociale est obligatoire." };
  const sb = await supabaseServeur();
  const { error } = await sb.from("clients").insert({ raison_sociale: raison, rccm: t(fd, "rccm"), ncc: t(fd, "ncc"),
    adresse: t(fd, "adresse"), telephone_whatsapp: t(fd, "telephone_whatsapp"), email: t(fd, "email"), interlocuteur_dedie: t(fd, "interlocuteur_dedie") });
  if (error) return { erreur: error.message };
  await sb.rpc("log_audit", { p_action: "CLIENT_CREE", p_detail: raison });
  revalidatePath("/clients"); return { ok: "Client ajouté." };
}
export async function supprimerClient(fd: FormData) {
  const sb = await supabaseServeur();
  const { error } = await sb.from("clients").delete().eq("id", String(fd.get("id")));
  if (!error) await sb.rpc("log_audit", { p_action: "CLIENT_SUPPRIME", p_detail: String(fd.get("id")) });
  revalidatePath("/clients");
}
