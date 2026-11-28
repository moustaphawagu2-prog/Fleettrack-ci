"use server";
import { supabaseServeur } from "@/lib/supabase/server";
export async function demanderDemo(_: { erreur?: string; ok?: string }, fd: FormData) {
  const entreprise = String(fd.get("entreprise") || "").trim(), telephone = String(fd.get("telephone") || "").trim();
  if (fd.get("site_web")) return { ok: "Merci, nous vous recontactons." };           // anti-robot (champ caché)
  if (!entreprise || !/^[+\d][\d\s.()-]{7,}$/.test(telephone)) return { erreur: "Indiquez votre entreprise et un numéro de téléphone valide." };
  const sb = await supabaseServeur();
  const { error } = await sb.from("demandes_demo").insert({ entreprise, telephone, besoin: String(fd.get("besoin") || "").slice(0, 1000) || null, date_souhaitee: String(fd.get("date_souhaitee") || "") || null });
  if (error) return { erreur: "Votre demande n'a pas pu être envoyée. Réessayez dans un instant." };
  return { ok: "Merci, nous vous recontactons très vite." };
}
