"use client";
import { useActionState } from "react";
import { seConnecter, validerPin } from "./actions";

export default function LoginForm({ logo, nom }: { logo: string | null; nom: string }) {
  const [e1, a1, p1] = useActionState(seConnecter, { etape: "mdp" as const });
  const [e2, a2, p2] = useActionState(validerPin, { etape: "pin" as const });
  const pin = e1.etape === "pin";
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="carte w-full max-w-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo ?? "/logo.jpg"} alt={nom} className="mx-auto mb-4 h-auto max-h-32 w-56 object-contain" />
        {!pin ? (
          <form action={a1} className="space-y-3">
            <input name="email" type="email" required placeholder="Email" className="champ" autoComplete="username" />
            <input name="mdp" type="password" required placeholder="Mot de passe" className="champ" autoComplete="current-password" />
            {e1.erreur && <p className="text-sm text-alerte">{e1.erreur}</p>}
            <button className="btn w-full" disabled={p1}>Continuer</button>
          </form>
        ) : (
          <form action={a2} className="space-y-3">
            <p className="text-sm text-slate-600">Saisissez votre code PIN à 4 chiffres.</p>
            <input name="pin" type="password" inputMode="numeric" pattern="\d{4}" maxLength={4} required autoFocus
              className="champ text-center text-2xl tracking-[.6em]" />
            {e2.erreur && <p className="text-sm text-alerte">{e2.erreur}</p>}
            <button className="btn w-full" disabled={p2}>Se connecter</button>
          </form>
        )}
      </div>
    </main>
  );
}
