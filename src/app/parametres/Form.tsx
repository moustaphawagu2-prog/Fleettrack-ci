"use client";
import { useActionState } from "react";
import { enregistrerEntreprise } from "./actions";
type E = Record<string, string | null>;
export default function Form({ e }: { e: E }) {
  const [r, a, p] = useActionState(enregistrerEntreprise, {} as { erreur?: string; ok?: string });
  const c = (n: string, ph: string) => <input name={n} defaultValue={e[n] ?? ""} placeholder={ph} className="champ" />;
  return (
    <form action={a} className="carte space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">{c("nom", "Nom de l'entreprise *")}{c("slogan", "Slogan")}{c("adresse", "Adresse")}
        {c("telephone", "Téléphone")}{c("email", "Email")}{c("site", "Site web")}{c("rccm", "RCCM")}{c("ncc", "NCC")}{c("banque", "Banque / RIB")}</div>
      <div className="grid gap-4 sm:grid-cols-2">{([["logo", "Logo", e.logo_url], ["cachet", "Cachet", e.cachet_url]] as const).map(([k, l, u]) => (
        <div key={k} className="space-y-1"><label className="block text-sm font-semibold">{l} (PNG ou JPEG, 2 Mo max)</label>
          <input name={k} type="file" accept="image/png,image/jpeg" className="text-sm" />
          {u && <>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u} alt={l} className="mt-2 h-20 w-auto rounded border bg-white p-1" />
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" name={"retirer_" + k} /> Retirer</label></>}</div>))}</div>
      <p className="text-xs text-slate-600">Le logo et le cachet apparaissent automatiquement sur les devis, factures et contrats PDF.</p>
      {r.erreur && <p className="text-sm text-alerte">{r.erreur}</p>}{r.ok && <p className="text-sm text-green-700">{r.ok}</p>}
      <button className="btn" disabled={p}>Enregistrer</button>
    </form>
  );
}
