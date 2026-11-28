import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import { fcfa, dateFr } from "@/lib/calcul";
import Pagination from "@/components/Pagination";
import Form from "./Form";
import ContratForm from "./ContratForm";
import { factureDefinitive, marquerPayee } from "../devis/actions";
const TAILLE = 10;
export default async function Factures({ searchParams }: { searchParams: Promise<{ page?: string; statut?: string }> }) {
  const sp = await searchParams, page = Math.max(1, Number(sp.page) || 1), statut = sp.statut ?? "";
  const sb = await supabaseServeur();
  const { data: clients } = await sb.from("clients").select("id, raison_sociale").order("raison_sociale");
  let req = sb.from("factures").select("*, clients(raison_sociale, telephone_whatsapp)", { count: "exact" });
  if (["emise", "payee"].includes(statut)) req = req.eq("statut", statut);
  const { data, count } = await req.order("created_at", { ascending: false }).range((page - 1) * TAILLE, page * TAILLE - 1);
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Factures</h1>
      <Form clients={clients ?? []} />
      <nav className="flex gap-2 text-sm">{[["", "Toutes"], ["emise", "À encaisser"], ["payee", "Payées"]].map(([v, l]) =>
        <Link key={v} href={`/factures?statut=${v}`} className={`rounded-xl px-4 py-2 ${statut === v ? "bg-marine text-white" : "border"}`}>{l}</Link>)}</nav>
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucune facture.</p>}
      <div className="space-y-3">{data?.map(f => {
        const cl = f.clients as { raison_sociale: string; telephone_whatsapp: string | null } | null;
        const retard = f.statut === "emise" && f.echeance && new Date(f.echeance) < new Date();
        const msg = encodeURIComponent(`Bonjour, rappel : la facture ${f.numero} de ${Math.round(f.total)} FCFA est arrivée à échéance. Merci de procéder au règlement.`);
        return (
        <article key={f.id} className="carte space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h3 className="font-bold">{f.numero} <span className="rounded-full bg-or/20 px-2 py-0.5 text-xs font-semibold">{f.type}</span></h3>
              <p className="text-sm text-slate-600">{cl?.raison_sociale} · échéance {dateFr(f.echeance)}</p></div>
            <p className="font-bold">{fcfa(f.total)}</p></div>
          <p className="text-xs text-slate-600">{f.total_en_lettres}</p>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className={retard ? "font-semibold text-alerte" : ""}>{retard ? "En retard" : f.statut}</span>
            <a href={`/api/pdf/factures/${f.id}`} target="_blank" className="font-semibold underline">PDF</a>
            {f.type === "proforma" && <form action={factureDefinitive}><input type="hidden" name="id" value={f.id} /><button className="font-semibold underline">Passer en définitive</button></form>}
            {f.statut === "emise" && <form action={marquerPayee}><input type="hidden" name="id" value={f.id} /><button className="font-semibold underline">Marquer payée</button></form>}
            {retard && cl?.telephone_whatsapp && <a className="font-semibold text-alerte underline" href={`https://wa.me/${cl.telephone_whatsapp.replace(/\D/g, "")}?text=${msg}`} target="_blank">Relancer sur WhatsApp</a>}
            <ContratForm id={f.id} />
          </div></article>); })}</div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base={`/factures?statut=${statut}`} />
    </main>
  );
}
