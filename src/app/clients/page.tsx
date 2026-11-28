import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import type { Role } from "@/lib/roles";
import Pagination from "@/components/Pagination";
import Supprimer from "@/components/Supprimer";
import FormClient from "./FormClient";
import { supprimerClient } from "./actions";
const TAILLE = 10;
export default async function Clients({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q = "", page: pg = "1" } = await searchParams;
  const page = Math.max(1, Number(pg) || 1), propre = q.replace(/[,%()]/g, "");
  const sb = await supabaseServeur();
  const { data: { user } } = await sb.auth.getUser();
  const { data: moi } = await sb.from("users").select("role").eq("id", user!.id).single();
  let req = sb.from("clients").select("*", { count: "exact" });
  if (q) req = req.or(`raison_sociale.ilike.%${propre}%,rccm.ilike.%${propre}%,ncc.ilike.%${propre}%`);
  const { data, count } = await req.order("raison_sociale").range((page - 1) * TAILLE, page * TAILLE - 1);
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Clients</h1><FormClient /></div>
      <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Rechercher raison sociale, RCCM, NCC" className="champ max-w-sm" /><button className="btn">Rechercher</button></form>
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucun client pour le moment.</p>}
      <div className="grid gap-4 md:grid-cols-2">{data?.map(c => (
        <article key={c.id} className="carte space-y-1">
          <div className="flex items-start justify-between"><h3 className="font-bold">{c.raison_sociale}</h3>
            <span className="rounded-full bg-or/20 px-3 py-1 text-xs font-semibold capitalize">{c.niveau_fidelite}</span></div>
          <p className="text-sm text-slate-600">RCCM {c.rccm ?? "—"} · NCC {c.ncc ?? "—"}</p>
          <p className="text-sm">{c.adresse ?? "—"}</p>
          <p className="text-sm">{c.telephone_whatsapp ? <a className="underline" href={`https://wa.me/${c.telephone_whatsapp.replace(/\D/g, "")}`}>WhatsApp {c.telephone_whatsapp}</a> : "—"} · {c.email ?? "—"}</p>
          {c.interlocuteur_dedie && <p className="text-sm">Interlocuteur : {c.interlocuteur_dedie}</p>}
          {(moi?.role as Role) === "admin" && <Supprimer action={supprimerClient} id={c.id} nom={c.raison_sociale} />}
        </article>))}</div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base={`/clients?q=${encodeURIComponent(q)}`} />
    </main>
  );
}
