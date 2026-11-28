"use client";
import { useActionState, useState } from "react";
import { creerCamion } from "./actions";
export default function FormCamion() {
  const [e, a, p] = useActionState(creerCamion, {} as { erreur?: string; ok?: string });
  const [ouvert, setOuvert] = useState(false);
  if (!ouvert) return <button onClick={() => setOuvert(true)} className="btn">Ajouter un camion</button>;
  const f = "champ";
  return (
    <form action={a} className="carte space-y-3">
      <h2 className="font-bold">Nouveau camion</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <input name="marque_modele" required placeholder="Marque / modèle *" className={f} />
        <input name="immatriculation" placeholder="Immatriculation" className={f} />
        <input name="categorie" placeholder="Catégorie (benne, plateau…)" className={f} />
        <select name="nombre_roues" required defaultValue="" className={f}>
          <option value="" disabled>Nombre de roues *</option><option value="6">6 roues</option>
          <option value="10">10 roues</option><option value="12">12 roues</option></select>
        <input name="ptac" type="number" step="any" placeholder="PTAC (t)" className={f} />
        <input name="capacite" type="number" step="any" placeholder="Capacité (t)" className={f} />
        <input name="km" type="number" placeholder="Kilométrage" className={f} />
        <input name="consommation" type="number" step="any" placeholder="Conso (L/100 km)" className={f} />
        <input name="tarif_jour" type="number" placeholder="Tarif / jour (FCFA)" className={f} />
        <input name="tarif_voyage" type="number" placeholder="Tarif / voyage" className={f} />
        <input name="tarif_km" type="number" placeholder="Tarif / km" className={f} />
        <input name="tarif_tonne" type="number" placeholder="Tarif / tonne" className={f} />
        <input name="tarif_mois" type="number" placeholder="Tarif / mois" className={f} />
        <label className="text-xs text-slate-600">Fin d'assurance<input name="assurance" type="date" className={f} /></label>
        <label className="text-xs text-slate-600">Visite technique<input name="visite_technique" type="date" className={f} /></label>
      </div>
      <label className="block text-xs text-slate-600">Photo du camion (PNG, JPEG ou WebP, 4 Mo max)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block text-sm" /></label>
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}
      {e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <div className="flex gap-2"><button className="btn" disabled={p}>Enregistrer</button>
        <button type="button" onClick={() => setOuvert(false)} className="rounded-xl border px-5 py-3">Fermer</button></div>
    </form>
  );
}
