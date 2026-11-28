"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseServeur, supabaseAdmin } from "@/lib/supabase/server";
import { PIN_COOKIE, signer } from "@/lib/pin-cookie";

type Etat = { etape: "mdp" | "pin"; erreur?: string };

export async function seConnecter(_: Etat, fd: FormData): Promise<Etat> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const sb = await supabaseServeur();
  const { error } = await sb.auth.signInWithPassword({ email, password: String(fd.get("mdp") || "") });
  if (error) {
    const ip = (await headers()).get("x-forwarded-for") ?? null;
    await supabaseAdmin().from("journal_audit").insert({ acteur_nom: email, action: "CONNEXION_ECHOUEE", detail: "Email ou mot de passe incorrect", ip });
    return { etape: "mdp", erreur: "Email ou mot de passe incorrect." };
  }
  return { etape: "pin" };
}

export async function validerPin(_: Etat, fd: FormData): Promise<Etat> {
  const sb = await supabaseServeur();
  const { data: r } = await sb.rpc("verifier_pin", { p_pin: String(fd.get("pin") || "") });
  if (r === "bloque") return { etape: "pin", erreur: "Trop d'essais. Réessayez dans 30 secondes." };
  if (r === "refuse") { await sb.auth.signOut(); return { etape: "mdp", erreur: "Compte désactivé. Contactez l'administrateur." }; }
  if (r === "incorrect") return { etape: "pin", erreur: "PIN incorrect." };
  const { data: { user } } = await sb.auth.getUser();
  (await cookies()).set(PIN_COOKIE, await signer(user!.id), { httpOnly: true, secure: true, sameSite: "lax", path: "/" });
  redirect(r === "changer_pin" ? "/changer-pin" : "/dashboard");
}

export async function changerPin(_: { erreur?: string }, fd: FormData) {
  const a = String(fd.get("pin") || ""), b = String(fd.get("confirm") || "");
  if (!/^\d{4}$/.test(a)) return { erreur: "Le PIN doit contenir 4 chiffres." };
  if (a !== b) return { erreur: "Les deux PIN ne correspondent pas." };
  if (a === "1234") return { erreur: "Choisissez un PIN différent de 1234." };
  const sb = await supabaseServeur();
  const { error } = await sb.rpc("changer_mon_pin", { p_nouveau: a });
  if (error) return { erreur: error.message };
  redirect("/dashboard");
}

export async function seDeconnecter() {
  const sb = await supabaseServeur();
  await sb.rpc("log_audit", { p_action: "DECONNEXION" });
  await sb.auth.signOut(); (await cookies()).delete(PIN_COOKIE); redirect("/login");
}
