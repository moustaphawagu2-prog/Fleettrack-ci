import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import { dateFr } from "@/lib/calcul";
import Pagination from "@/components/Pagination";
import Form from "./Form";
import { changerStatutReservation, creerMission, traiterDemandeLocation } from "./actions";
const TAILLE = 10;
export default async function Reservations({ searchParams }: { searchParams: Promise<{ page?: string; statut?: string }> }) {
  const sp = await searchParams, page = Math.max(1, Number(sp.page) || 1), statut = sp.statut ?? "";
  const sb = await supabaseServeur();
  const [{ data: clients }, { data: camions }, { data: chauffeurs }] = await Promise.all([
    sb.from("clients").select("id, raison_sociale").order("raison_sociale"),
    sb.from("camions").select("id, marque_modele, immatriculation, nombre_roues").order("marque_modele"),
    sb.from("chauffeurs").select("id, nom").order("nom")]);
  let req = sb.from("reservations").select("*, clients(raison_sociale), camions(marque_modele, immatriculation, nombre_roues), missions(id, statut, chauffeurs(nom))", { count: "exact" });
  if (["en_attente", "confirmee", "terminee", "annulee"].includes(statut)) req = req.eq("statut", statut);
  const { data, count } = await req.order("date_debut", { ascending: false }).range((page - 1) * TAILLE, page * TAILLE - 1);
  const { data: demandes } = await sb.from("demandes_location").select("id, besoin, dates, chantier, roues_souhaitees, created_at, clients(raison_sociale, niveau_fidelite, telephone_whatsapp)").eq("statut", "nouvelle").order("created_at");
  const prio = (d: { clients: unknown }) => ((d.clients as { niveau_fidelite: string } | null)?.niveau_fidelite ?? "or") === "or" ? 1 : 0;
  const demandesTriees = [...(demandes ?? [])].sort((a, b) => prio(a) - prio(b));
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Réservations et missions</h1>
      {demandesTriees.length > 0 && <section className="carte space-y-2"><h2 className="font-bold">Demandes de location des clients</h2>
        {demandesTriees.map(d => { const c = d.clients as unknown as { raison_sociale: string; niveau_fidelite: string; telephone_whatsapp: string | null } | null; return (
          <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm">
            <span>{c?.niveau_fidelite !== "or" && <b className="mr-1 rounded-full bg-or px-2 py-0.5 text-xs text-marine">Prioritaire</b>}<b>{c?.raison_sociale}</b> : {d.besoin}
              {d.dates ? ` · ${d.dates}` : ""}{d.chantier ? ` · ${d.chantier}` : ""}{d.roues_souhaitees ? ` · ${d.roues_souhaitees} roues` : ""}
              {c?.telephone_whatsapp && <> · <a className="underline" href={`https://wa.me/${c.telephone_whatsapp.replace(/\D/g, "")}`}>WhatsApp</a></>}</span>
            <form action={traiterDemandeLocation}><input type="hidden" name="id" value={d.id} /><button className="font-semibold underline">Marquer traitée</button></form></div>); })}</section>}
      <Form clients={(clients ?? []).map(c => ({ id: c.id, label: c.raison_sociale }))}
        camions={(camions ?? []).map(c => ({ id: c.id, label: `${c.marque_modele} ${c.immatriculation ?? ""} (${c.nombre_roues} roues)` }))} />
      <nav className="flex flex-wrap gap-2 text-sm">{[["", "Toutes"], ["en_attente", "En attente"], ["confirmee", "Confirmées"], ["terminee", "Terminées"], ["annulee", "Annulées"]].map(([v, l]) =>
        <Link key={v} href={`/reservations?statut=${v}`} className={`rounded-xl px-4 py-2 ${statut === v ? "bg-marine text-white" : "border"}`}>{l}</Link>)}</nav>
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucune réservation.</p>}
      <div className="space-y-3">{data?.map(r => {
        const cl = r.clients as { raison_sociale: string } | null, cm = r.camions as { marque_modele: string; immatriculation: string | null; nombre_roues: number } | null;
        const ms = (r.missions ?? []) as { id: string; statut: string; chauffeurs: { nom: string } | null }[];
        return (
        <article key={r.id} className="carte space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h3 className="font-bold">{cl?.raison_sociale} — {cm?.marque_modele} ({cm?.nombre_roues} roues)</h3>
              <p className="text-sm text-slate-600">{dateFr(r.date_debut)} au {dateFr(r.date_fin)} · {r.chantier ?? "chantier non précisé"}</p>
              <p className="text-sm">{[r.depart, r.arrivee].filter(Boolean).join(" → ")} {r.materiau ? `· ${r.materiau}` : ""} {r.tonnes ? `· ${r.tonnes} t` : ""} {r.voyages ? `· ${r.voyages} voyages` : ""}</p></div>
            <span className="rounded-full bg-or/20 px-3 py-1 text-xs font-semibold">{r.statut.replace("_", " ")}</span></div>
          {ms.map(m => <p key={m.id} className="text-sm">Mission : {m.chauffeurs?.nom} · {m.statut}</p>)}
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {r.statut === "en_attente" && <form action={changerStatutReservation}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="statut" value="confirmee" /><button className="font-semibold underline">Confirmer</button></form>}
            {!["annulee", "terminee"].includes(r.statut) && <form action={changerStatutReservation}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="statut" value="annulee" /><button className="font-semibold text-alerte underline">Annuler</button></form>}
            {ms.length === 0 && !["annulee", "terminee"].includes(r.statut) && (
              <form action={creerMission} className="flex gap-2"><input type="hidden" name="reservation_id" value={r.id} />
                <select name="chauffeur_id" required defaultValue="" className="rounded-xl border px-2 py-1"><option value="" disabled>Chauffeur</option>{chauffeurs?.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}</select>
                <button className="font-semibold underline">Créer la mission</button></form>)}
          </div></article>); })}</div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base={`/reservations?statut=${statut}`} />
    </main>
  );
}
