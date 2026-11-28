import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import type { Role } from "@/lib/roles";
import Pagination from "@/components/Pagination";
import Supprimer from "@/components/Supprimer";
import FormCamion from "./FormCamion";
import Calculateur from "./Calculateur";
import PhotoForm from "@/components/PhotoForm";
import { changerStatutCamion, supprimerCamion, changerPhotoCamion } from "./actions";

const TAILLE = 10;
const STATUTS = ["disponible", "loue", "maintenance", "hors_service"];
const COULEUR: Record<string, string> = { disponible: "bg-green-100 text-green-800", loue: "bg-or/20 text-marine",
  maintenance: "bg-slate-200 text-slate-700", hors_service: "bg-alerte/10 text-alerte" };
const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString("fr-FR") : "—";
const fcfa = (n: number | null) => n == null ? "—" : Math.round(n).toLocaleString("fr-FR") + " FCFA";
const bientot = (d: string | null) => d && (new Date(d).getTime() - Date.now()) / 864e5 < 30;

export default async function Camions({ searchParams }: { searchParams: Promise<{ q?: string; roues?: string; tri?: string; page?: string }> }) {
  const { q = "", roues = "", tri = "marque_modele", page: pg = "1" } = await searchParams;
  const page = Math.max(1, Number(pg) || 1);
  const sb = await supabaseServeur();
  const { data: { user } } = await sb.auth.getUser();
  const { data: moi } = await sb.from("users").select("role").eq("id", user!.id).single();
  const admin = (moi?.role as Role) === "admin";
  let req = sb.from("camions").select("*", { count: "exact" });
  if (q) req = req.or(`marque_modele.ilike.%${q.replace(/[,%()]/g, "")}%,immatriculation.ilike.%${q.replace(/[,%()]/g, "")}%`);
  if (["6", "10", "12"].includes(roues)) req = req.eq("nombre_roues", Number(roues));
  const col = ["marque_modele", "nombre_roues", "tarif_jour", "statut"].includes(tri) ? tri : "marque_modele";
  const { data, count } = await req.order(col).range((page - 1) * TAILLE, page * TAILLE - 1);
  const base = `/parc/camions?q=${encodeURIComponent(q)}&roues=${roues}&tri=${col}`;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Camions</h1><FormCamion />
      </div>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Rechercher marque ou immatriculation" className="champ max-w-xs" />
        <select name="roues" defaultValue={roues} className="champ max-w-[10rem]">
          <option value="">Toutes roues</option><option value="6">6 roues</option><option value="10">10 roues</option><option value="12">12 roues</option></select>
        <select name="tri" defaultValue={col} className="champ max-w-[11rem]">
          <option value="marque_modele">Tri : marque</option><option value="nombre_roues">Tri : roues</option>
          <option value="tarif_jour">Tri : tarif/jour</option><option value="statut">Tri : statut</option></select>
        <button className="btn">Filtrer</button>
      </form>
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucun camion. Cliquez sur « Ajouter un camion » pour commencer.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map(c => (
          <article key={c.id} className="carte space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.photo_url ? <img src={c.photo_url} alt={c.marque_modele} className="h-44 w-full rounded-xl object-cover" /> : <div className="grid h-24 place-items-center rounded-xl bg-perle text-xs text-slate-500">Aucune photo</div>}
            <details className="text-sm"><summary className="cursor-pointer font-semibold underline">{c.photo_url ? "Changer la photo" : "Ajouter une photo"}</summary><PhotoForm id={c.id} action={changerPhotoCamion} /></details>
            <div className="flex items-start justify-between gap-2">
              <div><h3 className="font-bold">{c.marque_modele}</h3>
                <p className="text-sm text-slate-600">{c.immatriculation ?? "Sans immatriculation"}{c.categorie ? ` · ${c.categorie}` : ""}</p></div>
              <span className="rounded-full bg-marine px-3 py-1 text-xs font-semibold text-white">{c.nombre_roues} roues</span>
            </div>
            <p className="text-sm">{fcfa(c.tarif_jour)} / jour · {fcfa(c.tarif_mois)} / mois · {c.capacite ?? "—"} t · {c.km ?? 0} km</p>
            <p className="text-xs">
              <span className={bientot(c.assurance) ? "font-semibold text-alerte" : ""}>Assurance : {fmtDate(c.assurance)}</span> ·{" "}
              <span className={bientot(c.visite_technique) ? "font-semibold text-alerte" : ""}>Visite technique : {fmtDate(c.visite_technique)}</span></p>
            <div className="flex items-center justify-between gap-2">
              <form action={changerStatutCamion} className="flex items-center gap-2">
                <input type="hidden" name="id" value={c.id} />
                <select name="statut" defaultValue={c.statut} className={`rounded-full px-3 py-1 text-xs font-semibold ${COULEUR[c.statut]}`}>
                  {STATUTS.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
                <button className="text-xs underline">OK</button>
              </form>
              {admin && <Supprimer action={supprimerCamion} id={c.id} nom={c.marque_modele} />}
            </div>
          </article>))}
      </div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base={base} />
      <Calculateur />
    </>
  );
}
