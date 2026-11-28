import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { supabaseServeur } from "@/lib/supabase/server";
import { fcfa, dateFr, type Ligne } from "@/lib/calcul";

const W = 595.28, H = 841.89, M = 48;
const MARINE = rgb(0.059, 0.161, 0.29), OR = rgb(0.788, 0.635, 0.153);
const net = (s: unknown) => String(s ?? "").replace(/[\u202f\u00a0]/g, " ").replace(/[^\x20-\x7E\u00A1-\u00FF’‘“”…–—€]/g, "?");

export async function GET(_: Request, { params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  if (!["devis", "factures", "contrats"].includes(type)) return new Response("Introuvable", { status: 404 });
  const sb = await supabaseServeur();
  const { data: doc } = await sb.from(type).select("*").eq("id", id).maybeSingle();
  if (!doc) return new Response("Document introuvable ou accès refusé", { status: 404 });
  const { data: ent } = await sb.from("entreprises").select("*").limit(1).maybeSingle();
  let clientNom = doc.locataire as string | undefined, clientInfo = "";
  if (type !== "contrats") {
    const { data: c } = await sb.from("clients").select("*").eq("id", doc.client_id).maybeSingle();
    clientNom = c?.raison_sociale; clientInfo = [c?.adresse, c?.rccm && "RCCM " + c.rccm, c?.ncc && "NCC " + c.ncc].filter(Boolean).join(" · ");
  }

  const pdf = await PDFDocument.create();
  const f = await pdf.embedFont(StandardFonts.Helvetica), fb = await pdf.embedFont(StandardFonts.HelveticaBold);
  const image = async (url?: string | null) => {
    if (!url) return null;
    try {
      const r = await fetch(url); if (!r.ok) return null;
      const b = new Uint8Array(await r.arrayBuffer());
      return b[0] === 0x89 ? await pdf.embedPng(b) : b[0] === 0xff ? await pdf.embedJpg(b) : null;
    } catch { return null; }
  };
  const logo = await image(ent?.logo_url), cachet = await image(ent?.cachet_url);
  const poserCachet = (x: number, haut: number) => { if (!cachet) return; const h = 60, w = Math.min(110, cachet.width * h / cachet.height); page.drawImage(cachet, { x, y: haut - h, width: w, height: h }); };
  let page: PDFPage, y = 0;
  const txt = (s: string, x: number, size = 10, font: PDFFont = f, color = rgb(0.1, 0.1, 0.15)) => page.drawText(net(s), { x, y, size, font, color });
  const nouvelle = () => { page = pdf.addPage([W, H]); y = H - M;
    page.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: MARINE });
    y -= 6; let nx = M;
    if (logo) { const h = 40, w = Math.min(130, logo.width * h / logo.height); page.drawImage(logo, { x: M, y: y - 36, width: w, height: h }); nx = M + w + 12; }
    txt(ent?.nom ?? "FleetTrack CI", nx, 16, fb, MARINE); y -= 13;
    if (ent?.slogan) { txt(ent.slogan, nx, 9); y -= 11; }
    txt([ent?.adresse, ent?.telephone, ent?.email].filter(Boolean).join(" · "), nx, 8.5); y -= 18;
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1.2, color: OR }); y -= 24; };
  const garde = (h: number) => { if (y - h < 70) nouvelle(); };
  const paragraphe = (s: string, size = 10, font = f) => {
    for (const ligne of net(s).split("\n")) {
      let cur = "";
      for (const mot of ligne.split(" ")) {
        const test = cur ? cur + " " + mot : mot;
        if (font.widthOfTextAtSize(test, size) > W - 2 * M && cur) { garde(14); txt(cur, M, size, font); y -= 14; cur = mot; } else cur = test;
      }
      garde(14); txt(cur, M, size, font); y -= 14;
    }
  };
  nouvelle();

  const titre = { devis: "DEVIS", factures: doc.type === "definitive" ? "FACTURE" : "FACTURE PROFORMA", contrats: "CONTRAT DE LOCATION" }[type]!;
  txt(titre, M, 20, fb, MARINE); txt(`N° ${doc.numero}`, W - M - 150, 11, fb); y -= 16;
  txt(`Date : ${dateFr(doc.created_at)}`, M, 10);
  if (type === "devis") txt(`Valable ${doc.validite_jours ?? 15} jours`, W - M - 150, 10);
  if (type === "factures" && doc.echeance) txt(`Échéance : ${dateFr(doc.echeance)}`, W - M - 150, 10);
  y -= 24;

  if (type !== "contrats") {
    txt("Client", M, 9, fb, OR); y -= 13; txt(clientNom ?? "", M, 12, fb); y -= 14; if (clientInfo) { txt(clientInfo, M, 9); y -= 14; }
    y -= 12;
    const cols = [M, 290, 345, 410, 490];
    page.drawRectangle({ x: M - 4, y: y - 6, width: W - 2 * M + 8, height: 20, color: MARINE });
    ["Désignation", "Qté", "Unité", "P.U.", "Montant"].forEach((h, i) => { txt(h, cols[i], 9, fb, rgb(1, 1, 1)); }); y -= 24;
    for (const l of doc.lignes as Ligne[]) {
      garde(20); txt(l.designation.slice(0, 48), cols[0], 9.5); txt(String(l.quantite), cols[1], 9.5); txt(l.unite, cols[2], 9.5);
      txt(fcfa(l.prix_unitaire).replace(" FCFA", ""), cols[3], 9.5); txt(fcfa(l.quantite * l.prix_unitaire).replace(" FCFA", ""), cols[4], 9.5); y -= 18;
      page.drawLine({ start: { x: M, y: y + 10 }, end: { x: W - M, y: y + 10 }, thickness: 0.4, color: rgb(0.85, 0.87, 0.9) });
    }
    y -= 8; garde(130);
    const ligneTot = (a: string, b: string, gras = false) => { txt(a, 330, 10, gras ? fb : f); txt(b, 450, 10, gras ? fb : f); y -= 15; };
    ligneTot("Sous-total", fcfa(doc.sous_total));
    if (doc.remise) ligneTot(`Remise ${doc.remise} %`, "- " + fcfa(Math.round(doc.sous_total * doc.remise / 100)));
    if (doc.frais_mobilisation) ligneTot("Mobilisation / démob.", fcfa(doc.frais_mobilisation));
    if (type === "factures") ligneTot(doc.tva_18 ? "TVA 18 %" : "TVA", fcfa(doc.tva ?? 0));
    else if (doc.tva_18) ligneTot("TVA 18 %", "incluse");
    ligneTot("TOTAL", fcfa(doc.total), true); y -= 8;
    paragraphe(`Arrêté à la somme de : ${doc.total_en_lettres}`, 10, fb);
    if (type === "factures") paragraphe(doc.avec_carburant ? "Carburant inclus." : "Carburant non inclus.", 9);
    y -= 20; garde(100); txt("Signature et cachet", W - M - 150, 9, fb, OR); poserCachet(W - M - 150, y - 6);
    if (ent?.banque) { y -= 85; paragraphe("Coordonnées bancaires : " + ent.banque, 9); }
  } else {
    paragraphe(`Entre : ${doc.loueur} (le loueur) et ${doc.locataire} (le locataire).`, 10.5); y -= 6;
    for (const [k, v] of [["Matériel", doc.materiel], ["Chantier", doc.chantier], ["Durée", doc.duree], ["Tarifs", doc.tarifs], ["Modalités", doc.modalites]] as [string, string][]) {
      if (!v) continue; garde(30); txt(k, M, 10, fb, MARINE); y -= 14; paragraphe(v, 10); y -= 4; }
    for (const c of (doc.clauses ?? []) as { titre: string; texte: string }[]) { garde(40); txt(c.titre, M, 10, fb, MARINE); y -= 14; paragraphe(c.texte, 10); y -= 4; }
    y -= 10; garde(80); txt("Signatures", M, 11, fb, OR); y -= 16;
    const sigs = (doc.signatures ?? []) as { partie: string; signataire: string; horodatage: string }[];
    for (const p of ["loueur", "locataire"]) {
      const s = sigs.find(x => x.partie === p);
      txt(`Le ${p} : ` + (s ? `${s.signataire}, signé le ${new Date(s.horodatage).toLocaleString("fr-FR")}` : "à signer"), M, 10); y -= 16; }
    if (cachet) { garde(75); poserCachet(W - M - 120, y - 6); }
  }

  const pages = pdf.getPages();   // pied de page dynamique
  pages.forEach((pg, i) => {
    const pied = [ent?.nom, ent?.rccm && "RCCM " + ent.rccm, ent?.ncc && "NCC " + ent.ncc].filter(Boolean).join(" · ");
    pg.drawLine({ start: { x: M, y: 44 }, end: { x: W - M, y: 44 }, thickness: 0.5, color: OR });
    pg.drawText(net(pied), { x: M, y: 30, size: 8, font: f, color: MARINE });
    pg.drawText(`Page ${i + 1}/${pages.length}`, { x: W - M - 50, y: 30, size: 8, font: f, color: MARINE });
  });
  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${doc.numero}.pdf"` } });
}
