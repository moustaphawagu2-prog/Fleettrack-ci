"use client";
import { useState } from "react";
const fmt = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/\u202f/g, " ") + " FCFA";
export default function Calculateur() {
  const [base, setBase] = useState(100000);
  return (
    <div className="carte space-y-2">
      <h2 className="font-bold">Calculateur de tarif selon les roues</h2>
      <input type="number" value={base} onChange={e => setBase(Number(e.target.value))} className="champ max-w-xs" aria-label="Tarif de base 6 roues" />
      <ul className="text-sm">
        <li>6 roues : <b>{fmt(base)}</b></li>
        <li>10 roues (+25 %) : <b>{fmt(base * 1.25)}</b></li>
        <li>12 roues (+50 %) : <b>{fmt(base * 1.5)}</b></li>
      </ul>
    </div>
  );
}
