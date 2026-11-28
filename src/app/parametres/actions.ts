"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
import { televerser, IMAGE_PDF } from "@/lib/upload";
const t = (fd: FormData, k: string) => String(fd.get(k) || "").trim() || null;
export async function enregistrerEntreprise(_: { erreur?: string; ok?: string }, fd: FormData) {
  const nom = t(fd, "nom");
  if (!nom) return { erreur: "Le nom de l'entreprise est obligatoire." };
  const sb = await supabaseServeur();
  const { data: role } = await sb.rpc("role_courant");
  if (role !== "admin") return { erreur: "Réservé à l'administrateur." };
  const champs: Record<string, unknown> = { nom, slogan: t(fd, "slogan"), adresse: t(fd, "adresse"), telephone: t(fd, "telephone"), email: t(fd, "email"),
    site: t(fd, "site"), rccm: t(fd, "rccm"), ncc: t(fd, "ncc"), banque: t(fd, "banque"), updated_at: new Date().toISOString() };
  for (const [cle, nomFr] of [["logo", "Logo"], ["cachet", "Cachet"]] as const) {
    const f = fd.get(cle);
    if (f instanceof File && f.size > 0) {
      const r = await televerser(f, "entreprise", IMAGE_PDF, 2 * 1048576);
      if (r.erreur) return { erreur: `${nomFr} : ${r.erreur}` };
      champs[cle + "_url"] = r.url;
    } else if (fd.get("retirer_" + cle) === "on") champs[cle + "_url"] = null;
  }
  const { data: ex } = await sb.from("entreprises").select("id").limit(1).maybeSingle();
  const { error } = ex ? await sb.from("entreprises").update(champs).eq("id", ex.id) : await sb.from("entreprises").insert(champs);
  if (error) return { erreur: error.message };
  await sb.rpc("log_audit", { p_action: "PARAMETRES_MAJ" });
  revalidatePath("/parametres"); return { ok: "Paramètres enregistrés." };
}
