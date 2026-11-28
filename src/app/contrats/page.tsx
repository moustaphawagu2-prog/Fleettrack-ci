import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import { dateFr } from "@/lib/calcul";
import Pagination from "@/components/Pagination";
import { signerContrat } from "../devis/actions";
const TAILLE = 10;
export default async function Contrats({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const sb = await supabaseServeur();
  const { data, count } = await sb.from("contrats").select("*", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * TAILLE, page * TAILLE - 1);
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Contrats</h1>
      <p className="text-sm text-slate-600">Un contrat se crée depuis une facture (bouton « Créer le contrat »).</p>
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucun contrat pour le moment.</p>}
      <div className="space-y-3">{data?.map(c => {
        const sigs = (c.signatures ?? []) as { partie: string; signataire: string; horodatage: string }[];
        return (
        <article key={c.id} className="carte space-y-2">
          <div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{c.numero}</h3><span className="text-sm text-slate-600">{dateFr(c.created_at)}</span></div>
          <p className="text-sm">{c.loueur} → {c.locataire} · {c.duree ?? "durée à préciser"}</p>
          <p className="text-xs text-slate-600">{sigs.length ? sigs.map(s => `${s.partie} : ${s.signataire}, ${new Date(s.horodatage).toLocaleString("fr-FR")}`).join(" | ") : "Non signé"}</p>
          <div className="flex gap-3 text-sm">
            <a href={`/api/pdf/contrats/${c.id}`} target="_blank" className="font-semibold underline">PDF</a>
            {["loueur", "locataire"].filter(p => !sigs.some(s => s.partie === p)).map(p =>
              <form key={p} action={signerContrat}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="partie" value={p} />
                <button className="font-semibold underline">Signer ({p})</button></form>)}
          </div></article>); })}</div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base="/contrats" />
    </main>
  );
}
