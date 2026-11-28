"use client";
import { useState } from "react";
import { LIBELLE, NIVEAU, type Role } from "@/lib/roles";
const ROLES = Object.keys(NIVEAU) as Role[];
export default function RoleChoix() {
  const [r, setR] = useState<Role>("gestionnaire");
  return (
    <div className="space-y-3">
      <select name="role" value={r} onChange={e => setR(e.target.value as Role)} className="champ">
        {ROLES.map(x => <option key={x} value={x}>{LIBELLE[x]} (N{NIVEAU[x]})</option>)}
      </select>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {ROLES.map(x => (
          <button type="button" key={x} onClick={() => setR(x)}
            className={`rounded-xl border p-3 text-sm font-semibold ${r === x ? "border-or bg-or/10" : "border-slate-200"}`}>
            {LIBELLE[x]}<br /><span className="font-normal text-slate-500">N{NIVEAU[x]}</span>
          </button>))}
      </div>
      <p className="text-sm">Rôle sélectionné : <b>{LIBELLE[r]} — Niveau {NIVEAU[r]}</b></p>
    </div>
  );
}
