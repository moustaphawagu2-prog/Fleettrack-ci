"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServeur, supabaseAdmin } from "@/lib/supabase/server";
import { totaux, remiseFidelite, niveauFidelite, type Ligne } from "@/lib/calcul";
import { montantEnLettres } from "@/lib/lettres";
import { CLAUSES, JURIDICTION } from "@/lib/clauses";

type Etat = { erreur?: string; ok?: string };

async function prochainNumero(sb: Awaited<ReturnType<typeof supabaseServeur>>, table: string, prefixe: string) {
  const an = new Date().getFullYear();
  const { count } = await sb.from(table).select("id", { count: "exact", head: true }).gte("created_at", `${an}-01-01`);
  return `${prefixe}-${an}-${String((count ?? 0) + 1).padStart(4, "0")}`;
}
function lire(fd: FormData): Ligne[] | null {
  try {
    const l = JSON.parse(String(fd.get("lignes") || "[]")) as Ligne[];
    const ok = l.length > 0 && l.every(x => x.designation?.trim() && x.quantite > 0 && x.prix_unitaire >= 0);
    return ok ? l.map(x => ({ designation: x.designation.trim(), unite: x.unite || "jour", quantite: Number(x.quantite), prix_unitaire: Number(x.prix_unitaire) })) : null;
  } catch { return null; }
}

export async function creerDocument(type: "devis" | "factures", _: Etat, fd: FormData): Promise<Etat> {
  const lignes = lire(fd);
  const client_id = String(fd.get("client_id") || "");
  if (!client_id) return { erreur: "Choisissez un client." };
  if (!lignes) return { erreur: "Ajoutez au moins une ligne complète (désignation, quantité, prix)." };
  const sb = await supabaseServeur();
  let remise = fd.get("remise") === "" || fd.get("remise") === null ? null : Number(fd.get("remise"));
  if (remise === null) {  // remise automatique Grands Comptes
    const { count } = await sb.from("factures").select("id", { count: "exact", head: true }).eq("client_id", client_id).eq("type", "definitive");
    remise = remiseFidelite(count ?? 0);
  }
  const mob = type === "factures" ? Number(fd.get("frais_mobilisation") || 0) : 0;
  const tva18 = fd.get("tva_18") === "on";
  const t = totaux(lignes, remise, mob, tva18);
  const numero = await prochainNumero(sb, type, type === "devis" ? "DEV" : "PRO");
  const base = { numero, client_id, lignes, remise, tva_18: tva18, sous_total: t.sous_total, total: t.total, total_en_lettres: montantEnLettres(t.total) };
  const { error } = type === "devis"
    ? await sb.from("devis").insert({ ...base, statut: "brouillon" })
    : await sb.from("factures").insert({ ...base, type: "proforma", frais_mobilisation: mob, avec_carburant: fd.get("avec_carburant") === "on", tva: t.tva,
        echeance: String(fd.get("echeance") || "") || null });
  if (error) return { erreur: error.code === "42501" ? "Votre rôle ne permet pas cette action." : error.message };
  await sb.rpc("log_audit", { p_action: type === "devis" ? "DEVIS_CREE" : "FACTURE_CREEE", p_detail: numero });
  revalidatePath("/" + type);
  return { ok: `${numero} créé (${montantEnLettres(t.total)}).` };
}

export async function devisEnFacture(fd: FormData) {
  const sb = await supabaseServeur();
  const { data: d } = await sb.from("devis").select("*").eq("id", String(fd.get("id"))).single();
  if (!d) return;
  const t = totaux(d.lignes, d.remise ?? 0, 0, d.tva_18);
  const numero = await prochainNumero(sb, "factures", "PRO");
  const { error } = await sb.from("factures").insert({ numero, type: "proforma", devis_id: d.id, client_id: d.client_id, lignes: d.lignes,
    remise: d.remise, tva_18: d.tva_18, sous_total: t.sous_total, tva: t.tva, total: t.total, total_en_lettres: montantEnLettres(t.total) });
  if (error) return;
  await sb.from("devis").update({ statut: "converti" }).eq("id", d.id);
  await sb.rpc("log_audit", { p_action: "DEVIS_EN_FACTURE", p_detail: `${d.numero} -> ${numero}` });
  redirect("/factures");
}

export async function factureDefinitive(fd: FormData) {
  const sb = await supabaseServeur();
  const { data: f } = await sb.from("factures").select("id, client_id, type").eq("id", String(fd.get("id"))).single();
  if (!f || f.type === "definitive") return;
  const numero = await prochainNumero(sb, "factures", "FAC");
  const { error } = await sb.from("factures").update({ type: "definitive", numero, statut: "emise" }).eq("id", f.id);
  if (error) return;
  const { count } = await sb.from("factures").select("id", { count: "exact", head: true }).eq("client_id", f.client_id).eq("type", "definitive");
  await supabaseAdmin().from("clients").update({ niveau_fidelite: niveauFidelite(count ?? 0) }).eq("id", f.client_id);
  await sb.rpc("log_audit", { p_action: "FACTURE_DEFINITIVE", p_detail: numero });
  revalidatePath("/factures");
}

export async function marquerPayee(fd: FormData) {
  const sb = await supabaseServeur();
  await sb.from("factures").update({ statut: "payee" }).eq("id", String(fd.get("id")));
  await sb.rpc("log_audit", { p_action: "FACTURE_PAYEE", p_detail: String(fd.get("id")) });
  revalidatePath("/factures");
}

export async function factureEnContrat(fd: FormData) {
  const sb = await supabaseServeur();
  const { data: f } = await sb.from("factures").select("*, clients(raison_sociale)").eq("id", String(fd.get("id"))).single();
  if (!f) return;
  const { data: ent } = await sb.from("entreprises").select("nom").limit(1).maybeSingle();
  const cles = Object.keys(CLAUSES).filter(k => fd.get("clause_" + k) === "on");
  const clauses = [...cles.map(k => CLAUSES[k]), { titre: "Juridiction", texte: JURIDICTION }];
  const numero = await prochainNumero(sb, "contrats", "CTR");
  const { error } = await sb.from("contrats").insert({ numero, facture_id: f.id, loueur: ent?.nom ?? "FleetTrack CI",
    locataire: (f.clients as { raison_sociale: string } | null)?.raison_sociale, materiel: f.lignes.map((l: Ligne) => l.designation).join(" ; "),
    chantier: String(fd.get("chantier") || "") || null, duree: String(fd.get("duree") || "") || null,
    tarifs: f.lignes.map((l: Ligne) => `${l.designation} : ${l.quantite} ${l.unite} x ${Math.round(l.prix_unitaire)} FCFA`).join("\n"),
    modalites: `Montant total : ${Math.round(f.total)} FCFA (${f.total_en_lettres}). Facture ${f.numero}.`, clauses });
  if (error) return;
  await sb.rpc("log_audit", { p_action: "CONTRAT_CREE", p_detail: numero });
  redirect("/contrats");
}

export async function signerContrat(fd: FormData) {
  const sb = await supabaseServeur();
  const { data: { user } } = await sb.auth.getUser();
  const { data: moi } = await sb.from("users").select("nom").eq("id", user!.id).single();
  const { data: c } = await sb.from("contrats").select("signatures").eq("id", String(fd.get("id"))).single();
  const partie = String(fd.get("partie")) === "locataire" ? "locataire" : "loueur";
  const sigs = [...(c?.signatures ?? []), { partie, signataire: moi?.nom, horodatage: new Date().toISOString() }];
  await sb.from("contrats").update({ signatures: sigs }).eq("id", String(fd.get("id")));
  await sb.rpc("log_audit", { p_action: "CONTRAT_SIGNE", p_detail: `${fd.get("id")} (${partie})` });
  revalidatePath("/contrats");
}
