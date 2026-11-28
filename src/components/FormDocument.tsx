"use client";
import { useActionState, useState } from "react";
import { totaux, fcfa, type Ligne } from "@/lib/calcul";
import { montantEnLettres } from "@/lib/lettres";

type Etat = { erreur?: string; ok?: string };
export default function FormDocument({ type, clients, action }: {
  type: "devis" | "factures"; clients: { id: string; raison_sociale: string }[]; action: (p: Etat, fd: FormData) => Promise<Etat> }) {
  const [e, a, p] = useActionState(action, {} as Etat);
  const [o, setO] = useState(false);
  const vide = (): Ligne => ({ designation: "", quantite: 1, unite: "jour", prix_unitaire: 0 });
  const [l, setL] = useState<Ligne[]>([vide()]);
  const [remise, setRemise] = useState("");
  const [mob, setMob] = useState(0);
  const [tva, setTva] = useState(true);
  if (!o) return <button onClick={() => setO(true)} className="btn">{type === "devis" ? "Nouveau devis" : "Nouvelle facture"}</button>;
  const maj = (i: number, k: keyof Ligne, v: string) => setL(l.map((x, j) => j === i ? { ...x, [k]: k === "designation" || k === "unite" ? v : Number(v) } : x));
  const t = totaux(l, Number(remise || 0), type === "factures" ? mob : 0, tva);
  return (
    <form action={a} className="carte w-full space-y-3">
      <input type="hidden" name="lignes" value={JSON.stringify(l)} />
      <div className="grid gap-3 sm:grid-cols-2">
        <select name="client_id" required defaultValue="" className="champ"><option value="" disabled>Client *</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.raison_sociale}</option>)}</select>
        {type === "factures" && <label className="text-xs text-slate-600">Échéance<input name="echeance" type="date" className="champ" /></label>}
      </div>
      <div className="space-y-2">{l.map((x, i) => (
        <div key={i} className="grid grid-cols-12 gap-2">
          <input value={x.designation} onChange={ev => maj(i, "designation", ev.target.value)} placeholder="Désignation (ex. Camion benne 10 roues)" className="champ col-span-12 sm:col-span-5" />
          <input type="number" min="0" step="any" value={x.quantite} onChange={ev => maj(i, "quantite", ev.target.value)} className="champ col-span-3 sm:col-span-2" aria-label="Quantité" />
          <select value={x.unite} onChange={ev => maj(i, "unite", ev.target.value)} className="champ col-span-4 sm:col-span-2">
            {["jour", "heure", "mois", "voyage", "km", "tonne", "forfait"].map(u => <option key={u}>{u}</option>)}</select>
          <input type="number" min="0" value={x.prix_unitaire} onChange={ev => maj(i, "prix_unitaire", ev.target.value)} className="champ col-span-4 sm:col-span-2" aria-label="Prix unitaire" />
          <button type="button" onClick={() => setL(l.length > 1 ? l.filter((_, j) => j !== i) : l)} className="col-span-1 text-alerte" aria-label="Retirer la ligne">×</button>
        </div>))}
        <button type="button" onClick={() => setL([...l, vide()])} className="text-sm font-semibold underline">+ Ajouter une ligne</button></div>
      <div className="grid gap-3 sm:grid-cols-4">
        <input name="remise" type="number" step="any" min="0" max="100" value={remise} onChange={ev => setRemise(ev.target.value)} placeholder="Remise % (auto si vide)" className="champ" />
        {type === "factures" && <input name="frais_mobilisation" type="number" min="0" value={mob || ""} onChange={ev => setMob(Number(ev.target.value))} placeholder="Mobilisation / démobilisation" className="champ" />}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="tva_18" checked={tva} onChange={ev => setTva(ev.target.checked)} /> TVA 18 %</label>
        {type === "factures" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="avec_carburant" /> Avec carburant</label>}
      </div>
      <div className="rounded-xl bg-perle p-3 text-sm">
        <p>Sous-total {fcfa(t.sous_total)} · TVA {fcfa(t.tva)}</p>
        <p className="font-bold">Total {fcfa(t.total)}</p><p className="text-slate-600">{montantEnLettres(t.total)}</p></div>
      {e.erreur && <p className="text-sm text-alerte">{e.erreur}</p>}{e.ok && <p className="text-sm text-green-700">{e.ok}</p>}
      <div className="flex gap-2"><button className="btn" disabled={p}>Enregistrer</button>
        <button type="button" onClick={() => setO(false)} className="rounded-xl border px-5 py-3">Fermer</button></div>
    </form>
  );
}
