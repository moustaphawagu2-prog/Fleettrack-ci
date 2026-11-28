"use server";
import { revalidatePath } from "next/cache";
import { supabaseServeur, supabaseAdmin } from "@/lib/supabase/server";
import { NIVEAU, type Role } from "@/lib/roles";

export async function creerUtilisateur(_: { erreur?: string; ok?: string }, fd: FormData) {
  const sb = await supabaseServeur();
  const role = String(fd.get("role")) as Role;
  const pin = String(fd.get("pin") || ""), email = String(fd.get("email") || "").trim().toLowerCase();
  const mdp = String(fd.get("mdp") || "");
  if (!(role in NIVEAU)) return { erreur: "Rôle invalide." };
  if (!/^\d{4}$/.test(pin)) return { erreur: "Le PIN doit contenir 4 chiffres." };
  if (mdp.length < 8) return { erreur: "Le mot de passe doit contenir au moins 8 caractères." };
  const { data: { user } } = await sb.auth.getUser();
  const { data: moi } = await sb.from("users").select("role").eq("id", user!.id).single();
  if (moi?.role !== "admin") return { erreur: "Réservé à l'administrateur." };
  const adm = supabaseAdmin();
  const { data, error } = await adm.auth.admin.createUser({ email, password: mdp, email_confirm: true });
  if (error) return { erreur: error.message };
  const { error: e2 } = await sb.rpc("creer_profil", { p_id: data.user.id, p_nom: String(fd.get("nom")), p_email: email,
    p_pin: pin, p_role: role, p_tel: String(fd.get("tel") || "") || null });
  if (e2) { await adm.auth.admin.deleteUser(data.user.id); return { erreur: e2.message }; }
  const nom = String(fd.get("nom")), tel = String(fd.get("tel") || "") || null;
  if (role === "chauffeur") await adm.from("chauffeurs").insert({ user_id: data.user.id, nom, telephone: tel });
  if (role === "client") await adm.from("clients").insert({ user_id: data.user.id, raison_sociale: nom, email, telephone_whatsapp: tel });
  revalidatePath("/utilisateurs");
  return { ok: "Utilisateur créé." };
}

export async function basculerActif(fd: FormData) {
  const sb = await supabaseServeur();
  const id = String(fd.get("id")), actif = fd.get("actif") === "true";
  const { data: { user } } = await sb.auth.getUser();
  if (id === user!.id) return;
  await sb.from("users").update({ actif: !actif }).eq("id", id);
  await sb.rpc("log_audit", { p_action: actif ? "COMPTE_DESACTIVE" : "COMPTE_REACTIVE", p_detail: id });
  revalidatePath("/utilisateurs");
}
