import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import { LIBELLE, NIVEAU, type Role } from "@/lib/roles";
import Pagination from "@/components/Pagination";
import { traiterDemande } from "./actions";
const TAILLE = 25;
export default async function Audit({ searchParams }: { searchParams: Promise<{ role?: string; du?: string; au?: string; q?: string; page?: string }> }) {
  const sp = await searchParams, page = Math.max(1, Number(sp.page) || 1), role = sp.role ?? "", q = (sp.q ?? "").replace(/[,%()]/g, "");
  const sb = await supabaseServeur();
  let req = sb.from("journal_audit").select("*", { count: "exact" });
  if (role in NIVEAU) {
    const { data: ids } = await sb.from("users").select("id").eq("role", role);
    req = req.in("acteur_id", (ids ?? []).map(u => u.id).concat("00000000-0000-0000-0000-000000000000"));
  }
  if (sp.du) req = req.gte("date", sp.du);
  if (sp.au) req = req.lte("date", sp.au + "T23:59:59");
  if (q) req = req.or(`action.ilike.%${q}%,acteur_nom.ilike.%${q}%,detail.ilike.%${q}%`);
  const { data, count } = await req.order("date", { ascending: false }).range((page - 1) * TAILLE, page * TAILLE - 1);
  const { data: demos } = await sb.from("demandes_demo").select("*").eq("statut", "nouvelle").order("created_at", { ascending: false }).limit(20);
  const base = `/audit?role=${role}&du=${sp.du ?? ""}&au=${sp.au ?? ""}&q=${encodeURIComponent(q)}`;
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Journal d'audit</h1>
      {demos && demos.length > 0 && <section className="carte space-y-2"><h2 className="font-bold">Demandes de démonstration à traiter</h2>
        {demos.map(d => <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm">
          <span><b>{d.entreprise}</b> · {d.telephone} {d.besoin ? `· ${d.besoin}` : ""}</span>
          <form action={traiterDemande}><input type="hidden" name="id" value={d.id} /><button className="font-semibold underline">Marquer traitée</button></form></div>)}</section>}
      <form className="flex flex-wrap items-end gap-2">
        <select name="role" defaultValue={role} className="champ max-w-[10rem]"><option value="">Tous les rôles</option>{(Object.keys(NIVEAU) as Role[]).map(r => <option key={r} value={r}>{LIBELLE[r]}</option>)}</select>
        <label className="text-xs text-slate-600">Du<input name="du" type="date" defaultValue={sp.du} className="champ" /></label>
        <label className="text-xs text-slate-600">Au<input name="au" type="date" defaultValue={sp.au} className="champ" /></label>
        <input name="q" defaultValue={q} placeholder="Action, nom, détail" className="champ max-w-[12rem]" /><button className="btn">Filtrer</button></form>
      <div className="carte overflow-x-auto p-0"><table className="w-full text-left text-sm">
        <thead className="bg-perle text-slate-600"><tr><th className="p-3">Date</th><th>Acteur</th><th>Action</th><th>Détail</th><th>IP</th></tr></thead>
        <tbody>{data?.map(j => <tr key={j.id} className="border-t"><td className="p-3 whitespace-nowrap">{new Date(j.date).toLocaleString("fr-FR")}</td>
          <td>{j.acteur_nom ?? "—"}</td><td className={j.action.includes("ECHOUEE") || j.action.includes("INCORRECT") ? "font-semibold text-alerte" : "font-semibold"}>{j.action}</td>
          <td className="max-w-xs truncate">{j.detail ?? ""}</td><td>{j.ip ?? ""}</td></tr>)}</tbody></table></div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base={base} />
    </main>
  );
}
