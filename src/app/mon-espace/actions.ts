"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur } from "@/lib/supabase/server";
export async function demanderLocation(_: { erreur?: string; ok?: string }, fd: FormData) {
  const besoin = String(fd.get("besoin") || "").trim();
  if (!besoin) return { erreur: "Décrivez votre besoin (type de camion ou d'engin, quantité)." };
  const sb = await supabaseServeur();
  const { data: cl } = await sb.from("clients").select("id").maybeSingle();
  if (!cl) return { erreur: "Votre compte n'est pas rattaché à une fiche client. Contactez-nous." };
  const roues = Number(fd.get("roues_souhaitees")) || null;
  const { error } = await sb.from("demandes_location").insert({ client_id: cl.id, besoin: besoin.slice(0, 1000), dates: String(fd.get("dates") || "").slice(0, 200) || null,
    chantier: String(fd.get("chantier") || "").slice(0, 200) || null, roues_souhaitees: roues && [6, 10, 12].includes(roues) ? roues : null });
  if (error) return { erreur: "Votre demande n'a pas pu être envoyée. Réessayez." };
  await sb.rpc("log_audit", { p_action: "DEMANDE_LOCATION", p_detail: besoin.slice(0, 80) });
  revalidatePath("/mon-espace"); return { ok: "Demande envoyée. Votre interlocuteur vous recontacte." };
}
