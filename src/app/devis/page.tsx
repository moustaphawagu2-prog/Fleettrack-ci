import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import { fcfa, dateFr } from "@/lib/calcul";
import Pagination from "@/components/Pagination";
import Form from "./Form";
import { devisEnFacture } from "./actions";
const TAILLE = 10;
export default async function Devis({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const sb = await supabaseServeur();
  const { data: clients } = await sb.from("clients").select("id, raison_sociale").order("raison_sociale");
  const { data, count } = await sb.from("devis").select("*, clients(raison_sociale)", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * TAILLE, page * TAILLE - 1);
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Devis</h1>
      <Form clients={clients ?? []} />
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucun devis. Créez-en un pour un client existant.</p>}
      <div className="space-y-3">{data?.map(d => {
        const expire = new Date(new Date(d.created_at).getTime() + (d.validite_jours ?? 15) * 864e5);
        return (
        <article key={d.id} className="carte flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-bold">{d.numero}</h3>
            <p className="text-sm text-slate-600">{(d.clients as { raison_sociale: string } | null)?.raison_sociale} · valide jusqu'au {dateFr(expire.toISOString())}</p>
            <p className="text-sm font-semibold">{fcfa(d.total)} <span className="font-normal text-slate-500">· {d.statut}</span></p></div>
          <div className="flex items-center gap-3 text-sm">
            <a href={`/api/pdf/devis/${d.id}`} target="_blank" className="font-semibold underline">PDF</a>
            {d.statut !== "converti" && <form action={devisEnFacture}><input type="hidden" name="id" value={d.id} /><button className="btn !px-4 !py-2 text-sm">Convertir en facture</button></form>}
          </div></article>); })}</div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base="/devis" />
    </main>
  );
}
