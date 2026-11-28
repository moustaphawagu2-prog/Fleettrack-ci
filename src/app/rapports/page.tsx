import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import { fcfa, dateFr } from "@/lib/calcul";
export default async function Rapports({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  const mois = /^\d{4}-\d{2}$/.test((await searchParams).mois ?? "") ? (await searchParams).mois! : new Date().toISOString().slice(0, 7);
  const [a, m] = mois.split("-").map(Number);
  const debut = `${mois}-01`, fin = new Date(Date.UTC(a, m, 1)).toISOString().slice(0, 10);
  const sb = await supabaseServeur();
  const { data: f } = await sb.from("factures").select("total, statut, client_id, clients(raison_sociale, niveau_fidelite)").eq("type", "definitive").gte("created_at", debut).lt("created_at", fin);
  const par = new Map<string, { nom: string; niveau: string; n: number; total: number; paye: number }>();
  for (const x of f ?? []) {
    const c = x.clients as unknown as { raison_sociale: string; niveau_fidelite: string } | null;
    const e = par.get(x.client_id) ?? { nom: c?.raison_sociale ?? "—", niveau: c?.niveau_fidelite ?? "or", n: 0, total: 0, paye: 0 };
    e.n++; e.total += Number(x.total); if (x.statut === "payee") e.paye += Number(x.total); par.set(x.client_id, e);
  }
  const lignes = [...par.values()].sort((p, q) => q.total - p.total);
  const total = lignes.reduce((s, l) => s + l.total, 0), paye = lignes.reduce((s, l) => s + l.paye, 0);
  const { data: camions } = await sb.from("camions").select("marque_modele, immatriculation, statut, nombre_roues, assurance, visite_technique");
  const { data: engins } = await sb.from("engins").select("marque_modele, statut, assurance, visite_technique");
  const parc = [...(camions ?? []), ...(engins ?? [])];
  const stat = (s: string) => parc.filter(x => x.statut === s).length;
  const echeances = (camions ?? []).flatMap(c => [["Assurance", c.assurance], ["Visite technique", c.visite_technique]].map(([t, d]) => ({ c, t, d })))
    .filter(x => x.d && (new Date(x.d as string).getTime() - Date.now()) / 864e5 < 30).sort((p, q) => String(p.d).localeCompare(String(q.d)));
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Rapports</h1>
      <form className="flex items-end gap-2"><label className="text-xs text-slate-600">Mois<input name="mois" type="month" defaultValue={mois} className="champ" /></label><button className="btn">Afficher</button></form>
      <section className="carte space-y-3"><h2 className="font-bold">Chiffre d'affaires par client — factures définitives</h2>
        <p className="text-sm">Total {fcfa(total)} · encaissé {fcfa(paye)} · reste {fcfa(total - paye)}</p>
        {lignes.length === 0 ? <p className="text-sm text-slate-600">Aucune facture définitive sur ce mois.</p> :
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-slate-600"><tr><th className="py-2">Client</th><th>Niveau</th><th>Factures</th><th>Total</th><th>Encaissé</th></tr></thead>
            <tbody>{lignes.map(l => <tr key={l.nom} className="border-t"><td className="py-2 font-semibold">{l.nom}</td><td className="capitalize">{l.niveau}</td><td>{l.n}</td><td>{fcfa(l.total)}</td><td>{fcfa(l.paye)}</td></tr>)}</tbody></table></div>}</section>
      <section className="carte space-y-2"><h2 className="font-bold">Rapport flotte</h2>
        <p className="text-sm">{parc.length} matériel(s) · {stat("disponible")} disponible(s) · {stat("loue")} loué(s) · {stat("maintenance")} en maintenance · {stat("hors_service")} hors service</p>
        <p className="text-sm">Camions : {[6, 10, 12].map(r => `${(camions ?? []).filter(c => c.nombre_roues === r).length} à ${r} roues`).join(", ")}</p>
        <h3 className="pt-2 text-sm font-bold">Échéances de moins de 30 jours (camions)</h3>
        {echeances.length === 0 ? <p className="text-sm text-slate-600">Aucune échéance proche.</p> :
          <ul className="text-sm">{echeances.map((x, i) => <li key={i} className="text-alerte">{x.c.marque_modele} {x.c.immatriculation ?? ""} — {x.t} le {dateFr(x.d as string)}</li>)}</ul>}</section>
      <p className="text-xs text-slate-500">Astuce : utilisez « Imprimer » de votre navigateur pour obtenir ce rapport en PDF.</p>
    </main>
  );
}
