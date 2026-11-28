"use client";
import { useActionState, useState } from "react";
import { creerChauffeur } from "./actions";
export default function FormChauffeur() {
  const [e, a, p] = useActionState(creerChauffeur, {} as { erreur?: string; ok?: string });
  const [o, setO] = useState(false);
  if (!o) return <button onClick={() => setO(true)} className="btn">Ajouter un chauffeur</button>;
  return (
    <form action={a} className="carte space-y-3">
      <div className="grid gap-3 sm:grid-cols-4">
        <input name="nom" required placeholder="Nom complet *" className="champ" />
        <input name="telephone" placeholder="Téléphone" className="champ" />
        <input name="permis_numero" placeholder="N° de permis" className="champ" />
        <label className="text-xs text-slate-600">Expiration du permis<input name="permis_expiration" type="date" className="champ" /></label>
      </div>
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}{e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <div className="flex gap-2"><button className="btn" disabled={p}>Enregistrer</button>
        <button type="button" onClick={() => setO(false)} className="rounded-xl border px-5 py-3">Fermer</button></div>
    </form>
  );
}
