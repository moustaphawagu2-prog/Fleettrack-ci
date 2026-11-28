"use client";
import { useActionState } from "react";
import { creerTemoignage } from "./actions";
export default function Form() {
  const [e, a, p] = useActionState(creerTemoignage, {} as { erreur?: string; ok?: string });
  return (
    <form action={a} className="carte space-y-3">
      <h2 className="font-bold">Ajouter un témoignage</h2>
      <div className="grid gap-3 sm:grid-cols-3"><input name="auteur" required placeholder="Nom de l'auteur *" className="champ" />
        <input name="fonction" placeholder="Fonction" className="champ" /><input name="entreprise" placeholder="Entreprise" className="champ" /></div>
      <textarea name="texte" required rows={3} maxLength={600} placeholder="Texte de l'avis, tel que donné par le client *" className="champ" />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label>Note <select name="note" defaultValue="5" className="champ !inline-block !w-auto">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} / 5</option>)}</select></label>
        <label className="flex items-center gap-2"><input type="checkbox" name="publie" defaultChecked /> Publier sur la page d'accueil</label></div>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="accord" className="mt-1" /> Cet avis est authentique et son auteur a accepté sa publication.</label>
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}{e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <button className="btn" disabled={p}>Enregistrer</button>
    </form>
  );
}
