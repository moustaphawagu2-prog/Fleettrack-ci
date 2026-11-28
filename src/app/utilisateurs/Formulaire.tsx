"use client";
import { useActionState } from "react";
import { creerUtilisateur } from "./actions";
import RoleChoix from "./RoleChoix";
export default function Formulaire() {
  const [e, a, p] = useActionState(creerUtilisateur, {} as { erreur?: string; ok?: string });
  return (
    <form action={a} className="carte space-y-3">
      <h2 className="font-bold">Nouvel utilisateur</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="nom" required placeholder="Nom complet" className="champ" />
        <input name="email" type="email" required placeholder="Email" className="champ" />
        <input name="tel" placeholder="Téléphone" className="champ" />
        <input name="mdp" type="password" required minLength={8} placeholder="Mot de passe (8 car. min.)" className="champ" />
        <input name="pin" inputMode="numeric" maxLength={4} required placeholder="PIN initial (4 chiffres)" className="champ" />
      </div>
      <RoleChoix />
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}
      {e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <button className="btn" disabled={p}>Créer l'utilisateur</button>
    </form>
  );
}
