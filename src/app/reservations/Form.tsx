"use client";
import { useActionState, useState } from "react";
import { creerReservation } from "./actions";
type Opt = { id: string; label: string };
export default function Form({ clients, camions }: { clients: Opt[]; camions: Opt[] }) {
  const [e, a, p] = useActionState(creerReservation, {} as { erreur?: string; ok?: string });
  const [o, setO] = useState(false);
  if (!o) return <button onClick={() => setO(true)} className="btn">Nouvelle réservation</button>;
  return (
    <form action={a} className="carte w-full space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <select name="client_id" required defaultValue="" className="champ"><option value="" disabled>Client *</option>{clients.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <select name="camion_id" required defaultValue="" className="champ"><option value="" disabled>Camion *</option>{camions.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <select name="roues_souhaitees" defaultValue="" className="champ"><option value="">Roues souhaitées</option><option>6</option><option>10</option><option>12</option></select>
        <label className="text-xs text-slate-600">Début *<input name="date_debut" type="date" required className="champ" /></label>
        <label className="text-xs text-slate-600">Fin *<input name="date_fin" type="date" required className="champ" /></label>
        <input name="chantier" placeholder="Chantier" className="champ" />
        <input name="depart" placeholder="Départ" className="champ" /><input name="arrivee" placeholder="Arrivée" className="champ" />
        <input name="arrivee_lat" type="number" step="any" placeholder="Latitude d'arrivée (optionnel)" className="champ" />
        <input name="arrivee_lng" type="number" step="any" placeholder="Longitude d'arrivée (optionnel)" className="champ" />
        <input name="materiau" placeholder="Matériau" className="champ" />
        <input name="tonnes" type="number" step="any" placeholder="Tonnes" className="champ" /><input name="voyages" type="number" placeholder="Voyages" className="champ" />
      </div>
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}{e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <div className="flex gap-2"><button className="btn" disabled={p}>Enregistrer</button>
        <button type="button" onClick={() => setO(false)} className="rounded-xl border px-5 py-3">Fermer</button></div>
    </form>
  );
}
