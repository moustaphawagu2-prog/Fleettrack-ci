import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
import Rafraichir from "./Rafraichir";
import { VITESSE_MOY, km, duree, ilYa } from "@/lib/geo";

export default async function Suivi() {
  const sb = await supabaseServeur();
  const { data: missions } = await sb.from("missions").select("id, chauffeurs(nom), reservations(chantier, depart, arrivee, arrivee_lat, arrivee_lng, camions(marque_modele, immatriculation, nombre_roues), clients(raison_sociale))").eq("statut", "en_cours");
  const ids = (missions ?? []).map(m => m.id);
  const { data: pos } = ids.length ? await sb.from("dernieres_positions").select("*").in("mission_id", ids) : { data: [] };
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
      <h1 className="text-2xl font-bold">Suivi des camions</h1>
      <Rafraichir />
      {missions?.length === 0 && <p className="carte text-sm text-slate-600">Aucune mission en cours. Le suivi apparaît quand un chauffeur démarre sa mission et partage sa position.</p>}
      <div className="grid gap-4 md:grid-cols-2">{missions?.map(m => {
        const r = m.reservations as unknown as { chantier: string | null; depart: string | null; arrivee: string | null; arrivee_lat: number | null; arrivee_lng: number | null;
          camions: { marque_modele: string; immatriculation: string | null; nombre_roues: number } | null; clients: { raison_sociale: string } | null } | null;
        const ch = m.chauffeurs as unknown as { nom: string } | null, p = pos?.find(x => x.mission_id === m.id);
        const ancien = p && Date.now() - new Date(p.created_at).getTime() > 5 * 60000;
        const dist = p && r?.arrivee_lat != null && r?.arrivee_lng != null ? km(p.latitude, p.longitude, r.arrivee_lat, r.arrivee_lng) : null;
        const eta = dist != null ? new Date(Date.now() + (dist / VITESSE_MOY) * 3600000) : null;
        return (
          <article key={m.id} className="carte space-y-2">
            <h2 className="font-bold">{r?.camions?.marque_modele} · {r?.camions?.immatriculation ?? "—"} ({r?.camions?.nombre_roues} roues)</h2>
            <p className="text-sm text-slate-600">{r?.clients?.raison_sociale} · {ch?.nom} · {r?.chantier ?? "—"}</p>
            <p className="text-sm">{[r?.depart, r?.arrivee].filter(Boolean).join(" → ")}</p>
            {!p ? <p className="text-sm text-slate-600">Position non partagée par le chauffeur.</p> : (<>
              <p className={`text-sm font-semibold ${ancien ? "text-alerte" : "text-green-700"}`}>{ancien ? "Signal ancien : " : "Position : "}{ilYa(p.created_at)}{p.vitesse_kmh != null ? ` · ${p.vitesse_kmh} km/h` : ""}</p>
              {eta && dist != null && <p className="text-sm">Arrivée estimée vers <b>{eta.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</b> (dans {duree(dist / VITESSE_MOY)}, {Math.round(dist)} km à vol d'oiseau)</p>}
              <details className="text-sm"><summary className="cursor-pointer font-semibold underline">Voir sur la carte</summary>
                <iframe loading="lazy" className="mt-2 h-60 w-full rounded-xl border" title={`Carte ${r?.camions?.marque_modele}`}
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${p.longitude - 0.02},${p.latitude - 0.012},${p.longitude + 0.02},${p.latitude + 0.012}&layer=mapnik&marker=${p.latitude},${p.longitude}`} />
                <a className="mt-1 inline-block underline" target="_blank" href={`https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=15/${p.latitude}/${p.longitude}`}>Ouvrir en grand</a></details></>)}
          </article>); })}</div>
    </main>
  );
}
