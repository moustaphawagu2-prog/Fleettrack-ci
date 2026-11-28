import { supabaseServeur } from "@/lib/supabase/server";
import type { Role } from "@/lib/roles";
import Pagination from "@/components/Pagination";
import Supprimer from "@/components/Supprimer";
import FormEngin from "./FormEngin";
import PhotoForm from "@/components/PhotoForm";
import { changerStatutEngin, supprimerEngin, changerPhotoEngin } from "./actions";

const TAILLE = 10;
const STATUTS = ["disponible", "loue", "maintenance", "hors_service"];
const fcfa = (n: number | null) => n == null ? "—" : Math.round(n).toLocaleString("fr-FR") + " FCFA";

export default async function Engins({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q = "", page: pg = "1" } = await searchParams;
  const page = Math.max(1, Number(pg) || 1);
  const sb = await supabaseServeur();
  const { data: { user } } = await sb.auth.getUser();
  const { data: moi } = await sb.from("users").select("role").eq("id", user!.id).single();
  const admin = (moi?.role as Role) === "admin";
  const propre = q.replace(/[,%()]/g, "");
  let req = sb.from("engins").select("*", { count: "exact" });
  if (q) req = req.or(`marque_modele.ilike.%${propre}%,immatriculation.ilike.%${propre}%,numero_serie.ilike.%${propre}%`);
  const { data, count } = await req.order("marque_modele").range((page - 1) * TAILLE, page * TAILLE - 1);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Engins</h1><FormEngin /></div>
      <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Rechercher marque, immatriculation, série" className="champ max-w-sm" /><button className="btn">Rechercher</button></form>
      {data?.length === 0 && <p className="carte text-sm text-slate-600">Aucun engin. Cliquez sur « Ajouter un engin » pour commencer.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map(g => (
          <article key={g.id} className="carte space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {g.photo_url ? <img src={g.photo_url} alt={g.marque_modele} className="h-44 w-full rounded-xl object-cover" /> : <div className="grid h-24 place-items-center rounded-xl bg-perle text-xs text-slate-500">Aucune photo</div>}
            <details className="text-sm"><summary className="cursor-pointer font-semibold underline">{g.photo_url ? "Changer la photo" : "Ajouter une photo"}</summary><PhotoForm id={g.id} action={changerPhotoEngin} /></details>
            <h3 className="font-bold">{g.marque_modele}</h3>
            <p className="text-sm text-slate-600">{g.categorie ?? "—"} · {g.immatriculation ?? g.numero_serie ?? "—"} · {g.compteur} {g.unite}</p>
            <p className="text-sm">{fcfa(g.tarif_jour)} / jour · {fcfa(g.tarif_mois)} / mois</p>
            <div className="flex items-center justify-between">
              <form action={changerStatutEngin} className="flex items-center gap-2">
                <input type="hidden" name="id" value={g.id} />
                <select name="statut" defaultValue={g.statut} className="rounded-full bg-perle px-3 py-1 text-xs font-semibold">
                  {STATUTS.map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
                <button className="text-xs underline">OK</button></form>
              {admin && <Supprimer action={supprimerEngin} id={g.id} nom={g.marque_modele} />}
            </div>
          </article>))}
      </div>
      <Pagination page={page} total={count ?? 0} taille={TAILLE} base={`/parc/engins?q=${encodeURIComponent(q)}`} />
    </>
  );
}
