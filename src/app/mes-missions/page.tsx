import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import { dateFr } from "@/lib/calcul";
import { seDeconnecter } from "../login/actions";
import Traceur from "./Traceur";
import { demarrerMission, terminerMission } from "./actions";

export default async function MesMissions() {
  const sb = await supabaseServeur();
  const { data } = await sb.from("missions").select("*, reservations(chantier, depart, arrivee, materiau, tonnes, date_debut, date_fin, camions(marque_modele, immatriculation, nombre_roues))").order("statut").limit(30);
  const champ = "champ";
  return (
    <main className="mx-auto max-w-2xl space-y-5 p-4">
      <header className="flex items-center justify-between"><div><Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link><h1 className="text-2xl font-bold">Mes missions</h1></div>
        <form action={seDeconnecter}><button className="rounded-xl border border-or px-4 py-2 text-sm font-semibold">Quitter</button></form></header>
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucune mission ne vous est affectée pour le moment.</p>}
      {data?.map(m => {
        const r = m.reservations as { chantier: string | null; depart: string | null; arrivee: string | null; materiau: string | null; tonnes: number | null; date_debut: string; date_fin: string;
          camions: { marque_modele: string; immatriculation: string | null; nombre_roues: number } | null } | null;
        return (
        <article key={m.id} className="carte space-y-3">
          <div className="flex items-start justify-between"><div><h2 className="font-bold">{r?.camions?.marque_modele} · {r?.camions?.immatriculation ?? "—"} ({r?.camions?.nombre_roues} roues)</h2>
            <p className="text-sm text-slate-600">{dateFr(r?.date_debut ?? null)} au {dateFr(r?.date_fin ?? null)} · {r?.chantier ?? "—"}</p>
            <p className="text-sm">{[r?.depart, r?.arrivee].filter(Boolean).join(" → ")} {r?.materiau ? `· ${r.materiau}` : ""} {r?.tonnes ? `· ${r.tonnes} t` : ""}</p></div>
            <span className="rounded-full bg-or/20 px-3 py-1 text-xs font-semibold">{m.statut}</span></div>
          {m.statut === "planifiee" && (
            <form action={demarrerMission} className="space-y-2"><input type="hidden" name="id" value={m.id} /><h3 className="text-sm font-bold">Checklist de sortie</h3>
              <div className="grid grid-cols-2 gap-2"><input name="carburant" type="number" min="0" max="100" required placeholder="Carburant (%)" className={champ} />
                <input name="km" type="number" min="0" step="any" required placeholder="Kilométrage" className={champ} /></div>
              <textarea name="etat" placeholder="État du camion au départ (pneus, carrosserie, dégâts…)" className={champ} rows={2} />
              <input name="signature" required placeholder="Signature : tapez votre nom complet" className={champ} />
              <button className="btn w-full">Démarrer la mission</button></form>)}
          {m.statut === "en_cours" && (<>
            <Traceur missionId={m.id} />
            <form action={terminerMission} className="space-y-2"><input type="hidden" name="id" value={m.id} /><h3 className="text-sm font-bold">Checklist de retour</h3>
              <p className="text-xs text-slate-600">Départ : {m.carburant_depart}% · {m.km_depart} km</p>
              <div className="grid grid-cols-2 gap-2"><input name="carburant" type="number" min="0" max="100" required placeholder="Carburant (%)" className={champ} />
                <input name="km" type="number" min={m.km_depart ?? 0} step="any" required placeholder="Kilométrage" className={champ} /></div>
              <textarea name="etat" placeholder="État du camion au retour" className={champ} rows={2} />
              <button className="btn w-full">Terminer la mission</button></form></>)}
          {m.statut === "terminee" && <p className="text-sm text-slate-600">Terminée · {m.km_depart} → {m.km_retour} km · carburant {m.carburant_depart}% → {m.carburant_retour}%</p>}
        </article>); })}
    </main>
  );
}
