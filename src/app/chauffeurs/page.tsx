import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import type { Role } from "@/lib/roles";
import { dateFr } from "@/lib/calcul";
import Pagination from "@/components/Pagination";
import Supprimer from "@/components/Supprimer";
import FormChauffeur from "./FormChauffeur";
import { supprimerChauffeur } from "./actions";
const TAILLE = 10;
export default async function Chauffeurs({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q = "", page: pg = "1" } = await searchParams;
  const page = Math.max(1, Number(pg) || 1), propre = q.replace(/[,%()]/g, "");
  const sb = await supabaseServeur();
  const { data: { user } } = await sb.auth.getUser();
  const { data: moi } = await sb.from("users").select("role").eq("id", user!.id).single();
  let req = sb.from("chauffeurs").select("*", { count: "exact" });
  if (q) req = req.or(`nom.ilike.%${propre}%,permis_numero.ilike.%${propre}%`);
  const { data, count } = await req.order("nom").range((page - 1) * TAILLE, page * TAILLE - 1);
  const proche = (d: string | null) => d && (new Date(d).getTime() - Date.now()) / 864e5 < 60;
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Chauffeurs</h1><FormChauffeur /></div>
      <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Rechercher nom ou permis" className="champ max-w-sm" /><button className="btn">Rechercher</button></form>
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucun chauffeur pour le moment.</p>}
      <div className="grid gap-4 md:grid-cols-2">{data?.map(c => (
        <article key={c.id} className="carte space-y-1"><h3 className="font-bold">{c.nom}</h3>
          <p className="text-sm text-slate-600">{c.telephone ?? "—"} · Permis {c.permis_numero ?? "—"}</p>
          <p className={`text-sm ${proche(c.permis_expiration) ? "font-semibold text-alerte" : ""}`}>Expire le {dateFr(c.permis_expiration)}</p>
          {(moi?.role as Role) === "admin" && <Supprimer action={supprimerChauffeur} id={c.id} nom={c.nom} />}
        </article>))}</div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base={`/chauffeurs?q=${encodeURIComponent(q)}`} />
    </main>
  );
}
