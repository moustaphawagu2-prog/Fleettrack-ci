import { supabaseServeur } from "@/lib/supabase/server";
import { fcfa, dateFr } from "@/lib/calcul";
import { seDeconnecter } from "../login/actions";
import Link from "next/link";
import Rafraichir from "../suivi/Rafraichir";
import DemandeForm from "./DemandeForm";
import { VITESSE_MOY, km, duree, ilYa, carteUrl } from "@/lib/geo";
export default async function MonEspace() {
  const sb = await supabaseServeur();   // la RLS ne renvoie que SES factures / contrats
  const { data: factures } = await sb.from("factures").select("id, numero, type, total, statut, echeance").order("created_at", { ascending: false });
  const { data: contrats } = await sb.from("contrats").select("id, numero, duree, created_at").order("created_at", { ascending: false });
  const { data: cl } = await sb.from("clients").select("raison_sociale, niveau_fidelite, interlocuteur_dedie, telephone_whatsapp").limit(1).maybeSingle();
  const { data: suivi } = await sb.rpc("suivi_client");
  const { data: demandes } = await sb.from("demandes_location").select("id, besoin, statut, created_at").order("created_at", { ascending: false }).limit(5);
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
      <header className="flex items-center justify-between"><div><Link href="/dashboard" className="text-sm text-slate-500">← Tableau de bord</Link>
        <h1 className="text-2xl font-bold">{cl?.raison_sociale ?? "Mon espace"}</h1>
        {cl && <p className="text-sm capitalize text-slate-600">Niveau {cl.niveau_fidelite}</p>}</div>
        <form action={seDeconnecter}><button className="rounded-xl border border-or px-4 py-2 text-sm font-semibold">Se déconnecter</button></form></header>
      {cl?.interlocuteur_dedie && <p className="carte text-sm">Votre interlocuteur : <b>{cl.interlocuteur_dedie}</b>
        {cl.telephone_whatsapp && <> · <a className="underline" href={`https://wa.me/${cl.telephone_whatsapp.replace(/\D/g, "")}`}>WhatsApp</a></>}</p>}
      {suivi && suivi.length > 0 && <section className="space-y-2"><h2 className="font-bold">Suivi de mes camions en direct</h2><Rafraichir />
        {suivi.map((x: { mission_id: string; camion: string; immatriculation: string | null; nombre_roues: number; chantier: string | null; depart: string | null; arrivee: string | null;
          arrivee_lat: number | null; arrivee_lng: number | null; latitude: number | null; longitude: number | null; vitesse_kmh: number | null; position_at: string | null }) => {
          const ancien = x.position_at && Date.now() - new Date(x.position_at).getTime() > 5 * 60000;
          const dist = x.latitude != null && x.longitude != null && x.arrivee_lat != null && x.arrivee_lng != null ? km(x.latitude, x.longitude, x.arrivee_lat, x.arrivee_lng) : null;
          const eta = dist != null ? new Date(Date.now() + (dist / VITESSE_MOY) * 3600000) : null;
          return (
          <article key={x.mission_id} className="carte space-y-2">
            <h3 className="font-bold">{x.camion} · {x.immatriculation ?? "—"} ({x.nombre_roues} roues)</h3>
            <p className="text-sm text-slate-600">{x.chantier ?? "—"} · {[x.depart, x.arrivee].filter(Boolean).join(" → ")}</p>
            {x.latitude == null || x.longitude == null || !x.position_at ? <p className="text-sm text-slate-600">En route : la position n'est pas encore disponible.</p> : (<>
              <p className={`text-sm font-semibold ${ancien ? "text-alerte" : "text-green-700"}`}>{ancien ? "Dernier signal : " : "Position : "}{ilYa(x.position_at)}</p>
              {eta && dist != null && <p className="text-sm">Arrivée estimée vers <b>{eta.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</b> (indicatif)</p>}
              <iframe loading="lazy" className="h-56 w-full rounded-xl border" title={`Carte ${x.camion}`} src={carteUrl(x.latitude, x.longitude)} /></>)}
          </article>); })}</section>}
      {cl && <DemandeForm prioritaire={cl.niveau_fidelite !== "or"} />}
      {demandes && demandes.length > 0 && <section className="space-y-2"><h2 className="font-bold">Mes demandes</h2>
        {demandes.map(d => <div key={d.id} className="carte text-sm"><span className="font-semibold">{dateFr(d.created_at)}</span> · {d.besoin} · <i>{d.statut}</i></div>)}</section>}
      <section className="space-y-2"><h2 className="font-bold">Mes factures</h2>
        {factures?.length === 0 && <p className="carte text-sm text-slate-600">Aucune facture.</p>}
        {factures?.map(f => <div key={f.id} className="carte flex items-center justify-between text-sm"><span>{f.numero} · {f.statut} · {dateFr(f.echeance)}</span>
          <span className="flex gap-3"><b>{fcfa(f.total)}</b><a className="underline" target="_blank" href={`/api/pdf/factures/${f.id}`}>PDF</a></span></div>)}</section>
      <section className="space-y-2"><h2 className="font-bold">Mes contrats</h2>
        {contrats?.length === 0 && <p className="carte text-sm text-slate-600">Aucun contrat.</p>}
        {contrats?.map(c => <div key={c.id} className="carte flex items-center justify-between text-sm"><span>{c.numero} · {c.duree ?? "—"}</span>
          <a className="underline" target="_blank" href={`/api/pdf/contrats/${c.id}`}>PDF</a></div>)}</section>
    </main>
  );
}
