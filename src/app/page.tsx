import Link from "next/link";
import { supabaseServeur } from "@/lib/supabase/server";
const OFFRES = [
  { nom: "Starter", prix: "750 000 FCFA", vedette: false, pour: "Pour démarrer avec un petit parc." },
  { nom: "Business", prix: "1 500 000 FCFA", vedette: true, pour: "Pour une entreprise de location en croissance." },
  { nom: "Groupe", prix: "3 000 000 FCFA", vedette: false, pour: "Pour les groupes à plusieurs sites." },
];
const ATOUTS = [
  ["Parc complet", "Camions 6, 10 et 12 roues et engins : tarifs, assurances, visites techniques et statuts au même endroit."],
  ["Documents prêts à envoyer", "Devis, factures et contrats en PDF A4, avec le total en lettres et la TVA 18 %."],
  ["Chaque rôle voit son espace", "Admin, gestionnaire, comptable, chauffeur et client accèdent uniquement à ce qui les concerne."],
  ["Suivi des missions", "Le chauffeur remplit la checklist de sortie et de retour depuis son téléphone."],
];
const SECURITE = ["Mots de passe hashés et code PIN à 4 chiffres par utilisateur", "Compte bloqué 30 secondes après 3 PIN incorrects",
  "Journal d'audit de chaque connexion et action importante", "Droits vérifiés côté serveur sur chaque page"];
export default async function Accueil() {
  const sb = await supabaseServeur();
  const { data: ent } = await sb.from("entreprise_publique").select("nom, logo_url").maybeSingle();
  const { data: avis } = await sb.from("temoignages").select("id, auteur, fonction, entreprise, texte, note").eq("publie", true).order("created_at", { ascending: false }).limit(6);
  return (
    <main>
      <header className="bg-white shadow-doux"><div className="mx-auto flex max-w-5xl items-center justify-between p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ent?.logo_url ?? "/logo.jpg"} alt={ent?.nom ?? "FleetTrack CI"} className="h-12 w-auto" />
        <nav className="flex items-center gap-3 text-sm font-semibold"><Link href="/demo" className="rounded-xl bg-marine px-4 py-2 text-white">Demander une démonstration</Link>
          <Link href="/login" className="rounded-xl border border-or px-4 py-2">Se connecter</Link></nav></div></header>
      <section className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
        <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Gérez votre location de camions et d'engins, du devis au retour du camion.</h1>
        <p className="mt-4 max-w-xl text-lg text-slate-600">FleetTrack CI, pour les loueurs de poids lourds et d'engins BTP, mines et carrières en Côte d'Ivoire.</p>
        <Link href="/demo" className="btn mt-8 inline-block">Demander une démonstration privée</Link>
      </section>
      <section className="mx-auto max-w-5xl px-4 pb-14"><h2 className="mb-6 text-2xl font-bold">Pourquoi FleetTrack CI</h2>
        <div className="grid gap-4 sm:grid-cols-2">{ATOUTS.map(([t, d]) => <div key={t} className="carte"><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></div>)}</div></section>
      <section className="mx-auto max-w-5xl px-4 pb-14"><h2 className="mb-6 text-2xl font-bold">Nos offres</h2>
        <div className="grid gap-4 sm:grid-cols-3">{OFFRES.map(o => (
          <div key={o.nom} className={`carte ${o.vedette ? "border-2 border-or sm:-translate-y-2" : ""}`}>
            {o.vedette && <p className="mb-2 inline-block rounded-full bg-or px-3 py-1 text-xs font-bold text-marine">Le plus choisi</p>}
            <h3 className="text-xl font-bold">{o.nom}</h3><p className="mt-1 text-2xl font-bold">{o.prix}</p><p className="mt-2 text-sm text-slate-600">{o.pour}</p>
            <Link href="/demo" className="mt-4 inline-block text-sm font-semibold underline">Demander une démonstration</Link></div>))}</div></section>
      {avis && avis.length > 0 && <section className="mx-auto max-w-5xl px-4 pb-14"><h2 className="mb-6 text-2xl font-bold">Témoignages</h2>
        <div className="grid gap-4 sm:grid-cols-2">{avis.map(a => (
          <figure key={a.id} className="carte"><p className="text-or" aria-label={`${a.note} étoiles sur 5`}>{"★".repeat(a.note)}{"☆".repeat(5 - a.note)}</p>
            <blockquote className="mt-2 text-sm">{a.texte}</blockquote>
            <figcaption className="mt-3 text-sm font-semibold">{a.auteur}<span className="font-normal text-slate-600">{[a.fonction, a.entreprise].filter(Boolean).length ? " · " + [a.fonction, a.entreprise].filter(Boolean).join(", ") : ""}</span></figcaption></figure>))}</div></section>}
      <section className="bg-marine py-12 text-white"><div className="mx-auto max-w-5xl px-4"><h2 className="mb-4 text-2xl font-bold">Confiance et sécurité</h2>
        <ul className="grid gap-2 sm:grid-cols-2">{SECURITE.map(s => <li key={s} className="rounded-xl bg-white/10 p-3 text-sm">{s}</li>)}</ul></div></section>
      <footer className="p-6 text-center text-sm text-slate-500">{ent?.nom ?? "FleetTrack CI"} — Gestion de location d'engins</footer>
    </main>
  );
}
