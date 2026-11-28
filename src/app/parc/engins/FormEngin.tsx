"use client";
import { useActionState, useState } from "react";
import { creerEngin } from "./actions";
export default function FormEngin() {
  const [e, a, p] = useActionState(creerEngin, {} as { erreur?: string; ok?: string });
  const [ouvert, setOuvert] = useState(false);
  if (!ouvert) return <button onClick={() => setOuvert(true)} className="btn">Ajouter un engin</button>;
  return (
    <form action={a} className="carte space-y-3">
      <h2 className="font-bold">Nouvel engin</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="marque_modele" required placeholder="Marque / modèle *" className="champ" />
        <input name="categorie" placeholder="Catégorie (pelle, chargeuse…)" className="champ" />
        <input name="immatriculation" placeholder="Immatriculation" className="champ" />
        <input name="numero_serie" placeholder="N° de série" className="champ" />
        <input name="compteur" type="number" step="any" placeholder="Compteur" className="champ" />
        <select name="unite" required defaultValue="" className="champ"><option value="" disabled>Unité *</option>
          <option value="heures">Heures</option><option value="km">Kilomètres</option></select>
        <input name="tarif_jour" type="number" placeholder="Tarif / jour (FCFA)" className="champ" />
        <input name="tarif_mois" type="number" placeholder="Tarif / mois (FCFA)" className="champ" />
        <label className="text-xs text-slate-600">Fin d'assurance<input name="assurance" type="date" className="champ" /></label>
        <label className="text-xs text-slate-600">Visite technique<input name="visite_technique" type="date" className="champ" /></label>
      </div>
      <label className="block text-xs text-slate-600">Photo de l'engin (PNG, JPEG ou WebP, 4 Mo max)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block text-sm" /></label>
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}
      {e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <div className="flex gap-2"><button className="btn" disabled={p}>Enregistrer</button>
        <button type="button" onClick={() => setOuvert(false)} className="rounded-xl border px-5 py-3">Fermer</button></div>
    </form>
  );
}
