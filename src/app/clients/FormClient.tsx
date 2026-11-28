"use client";
import { useActionState, useState } from "react";
import { creerClient } from "./actions";
export default function FormClient() {
  const [e, a, p] = useActionState(creerClient, {} as { erreur?: string; ok?: string });
  const [o, setO] = useState(false);
  if (!o) return <button onClick={() => setO(true)} className="btn">Ajouter un client</button>;
  return (
    <form action={a} className="carte space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="raison_sociale" required placeholder="Raison sociale *" className="champ" />
        <input name="rccm" placeholder="RCCM" className="champ" /><input name="ncc" placeholder="NCC" className="champ" />
        <input name="adresse" placeholder="Adresse" className="champ" />
        <input name="telephone_whatsapp" placeholder="Téléphone / WhatsApp" className="champ" />
        <input name="email" type="email" placeholder="Email" className="champ" />
        <input name="interlocuteur_dedie" placeholder="Interlocuteur dédié" className="champ" />
      </div>
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}{e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <div className="flex gap-2"><button className="btn" disabled={p}>Enregistrer</button>
        <button type="button" onClick={() => setO(false)} className="rounded-xl border px-5 py-3">Fermer</button></div>
    </form>
  );
}
