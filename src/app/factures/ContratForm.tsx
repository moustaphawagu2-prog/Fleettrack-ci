"use client";
import { useRef } from "react";
import { CLAUSES } from "@/lib/clauses";
import { factureEnContrat } from "../devis/actions";
export default function ContratForm({ id }: { id: string }) {
  const d = useRef<HTMLDialogElement>(null);
  return (<>
    <button type="button" onClick={() => d.current?.showModal()} className="text-xs font-semibold underline">Créer le contrat</button>
    <dialog ref={d} className="w-[92vw] max-w-md rounded-2xl p-6 shadow-doux backdrop:bg-black/40">
      <form action={factureEnContrat} className="space-y-3">
        <input type="hidden" name="id" value={id} />
        <h3 className="font-bold">Clauses du contrat</h3>
        <input name="chantier" placeholder="Chantier" className="champ" /><input name="duree" placeholder="Durée (ex. 3 mois)" className="champ" />
        {Object.entries(CLAUSES).map(([k, c]) => (
          <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name={"clause_" + k} defaultChecked={k === "assurance" || k === "penalites"} /> {c.titre}</label>))}
        <p className="text-xs text-slate-600">La clause de juridiction d'Abidjan est toujours incluse.</p>
        <div className="flex gap-2"><button className="btn">Créer</button>
          <button type="button" onClick={() => d.current?.close()} className="rounded-xl border px-5 py-3">Annuler</button></div>
      </form></dialog></>);
}
