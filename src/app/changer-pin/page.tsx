"use client";
import { useActionState } from "react";
import { changerPin } from "../login/actions";
export default function ChangerPin() {
  const [e, a, p] = useActionState(changerPin, {} as { erreur?: string });
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form action={a} className="carte w-full max-w-sm space-y-3">
        <h1 className="text-xl font-bold">Choisissez votre nouveau PIN</h1>
        <p className="text-sm text-slate-600">Le PIN initial doit être remplacé avant de continuer.</p>
        <input name="pin" type="password" inputMode="numeric" maxLength={4} placeholder="Nouveau PIN" className="champ" required />
        <input name="confirm" type="password" inputMode="numeric" maxLength={4} placeholder="Confirmer le PIN" className="champ" required />
        {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}
        <button className="btn w-full" disabled={p}>Enregistrer le PIN</button>
      </form>
    </main>
  );
}
