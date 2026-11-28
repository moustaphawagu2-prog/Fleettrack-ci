"use client";
import { useActionState } from "react";
import { demanderDemo } from "./actions";
export default function Form() {
  const [e, a, p] = useActionState(demanderDemo, {} as { erreur?: string; ok?: string });
  if (e.ok) return <p className="carte text-green-700">{e.ok}</p>;
  return (
    <form action={a} className="carte space-y-3">
      <input name="entreprise" required placeholder="Votre entreprise *" className="champ" />
      <input name="telephone" required placeholder="Téléphone / WhatsApp *" className="champ" />
      <label className="block text-xs text-slate-600">Date souhaitée<input name="date_souhaitee" type="date" className="champ" /></label>
      <textarea name="besoin" rows={3} placeholder="Votre besoin (nombre de camions, engins…)" className="champ" />
      <input name="site_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}
      <button className="btn w-full" disabled={p}>Envoyer ma demande</button>
    </form>
  );
}
