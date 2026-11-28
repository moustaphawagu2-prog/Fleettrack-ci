"use client";
import { useActionState } from "react";
import { demanderLocation } from "./actions";
export default function DemandeForm({ prioritaire }: { prioritaire: boolean }) {
  const [e, a, p] = useActionState(demanderLocation, {} as { erreur?: string; ok?: string });
  return (
    <form action={a} className="carte space-y-3">
      <h2 className="font-bold">Demander une location{prioritaire && <span className="ml-2 rounded-full bg-or px-2 py-0.5 text-xs text-marine">Traitement prioritaire</span>}</h2>
      <textarea name="besoin" required rows={3} placeholder="Votre besoin (ex. 2 camions bennes pour du gravier)" className="champ" />
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="dates" placeholder="Dates souhaitées" className="champ" /><input name="chantier" placeholder="Chantier" className="champ" />
        <select name="roues_souhaitees" defaultValue="" className="champ"><option value="">Roues souhaitées</option><option>6</option><option>10</option><option>12</option></select></div>
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}{e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <button className="btn" disabled={p}>Envoyer la demande</button>
    </form>
  );
}
