import { supabaseServeur } from "@/lib/supabase/server";
import { seDeconnecter } from "../login/actions";
import { LIBELLE, NIVEAU, type Role } from "@/lib/roles";
import Link from "next/link";

const M = {
  parc: { href: "/parc", titre: "Parc : camions & engins", texte: "Flotte, tarifs, statuts, assurances" },
  clients: { href: "/clients", titre: "Clients", texte: "RCCM, NCC, WhatsApp, fidélité" },
  chauffeurs: { href: "/chauffeurs", titre: "Chauffeurs", texte: "Permis et affectations" },
  devis: { href: "/devis", titre: "Devis", texte: "Création, validité 15 jours, conversion" },
  factures: { href: "/factures", titre: "Factures", texte: "Proforma, définitive, relances" },
  contrats: { href: "/contrats", titre: "Contrats", texte: "Clauses, signatures horodatées" },
  parametres: { href: "/parametres", titre: "Paramètres entreprise", texte: "Infos légales des PDF" },
  users: { href: "/utilisateurs", titre: "Utilisateurs & rôles", texte: "Créer, désactiver, changer un rôle" },
  reservations: { href: "/reservations", titre: "Réservations & missions", texte: "Planning, affectation des chauffeurs" },
  suivi: { href: "/suivi", titre: "Suivi des camions", texte: "Position en direct, arrivée estimée" },
  temoignages: { href: "/temoignages", titre: "Témoignages", texte: "Avis clients affichés sur la page d'accueil" },
  rapports: { href: "/rapports", titre: "Rapports", texte: "Rapport mensuel par client et flotte" },
  audit: { href: "/audit", titre: "Journal d'audit", texte: "Actions, connexions, demandes de démo" },
  missions: { href: "/mes-missions", titre: "Mes missions", texte: "Checklist de sortie et de retour" },
  espace: { href: "/mon-espace", titre: "Mon espace", texte: "Mes factures et contrats" },
};
const MODULES: Record<Role, { href: string; titre: string; texte: string }[]> = {
  admin: [M.suivi, M.reservations, M.rapports, M.audit, M.parc, M.clients, M.chauffeurs, M.devis, M.factures, M.contrats, M.parametres, M.temoignages, M.users],
  gestionnaire: [M.suivi, M.reservations, M.parc, M.clients, M.chauffeurs],
  comptable: [M.devis, M.factures, M.contrats, M.rapports],
  chauffeur: [M.missions], client: [M.espace],
};
export default async function Dashboard() {
  const sb = await supabaseServeur();
  const { data: { user } } = await sb.auth.getUser();
  const { data: u } = await sb.from("users").select("nom, role").eq("id", user!.id).single();
  const role = u!.role as Role;
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bonjour, {u!.nom}</h1>
          <p className="text-sm text-slate-600">{LIBELLE[role]} — Niveau {NIVEAU[role]}</p>
        </div>
        <form action={seDeconnecter}><button className="rounded-xl border border-or px-4 py-2 text-sm font-semibold">Se déconnecter</button></form>
      </header>
      <section className="grid gap-4 sm:grid-cols-2">
        {MODULES[role].map(m => (
          <Link key={m.href} href={m.href} className="carte border-t-4 border-or">
            <h2 className="font-bold">{m.titre}</h2><p className="text-sm text-slate-600">{m.texte}</p>
          </Link>))}
        {MODULES[role].length === 0 && <p className="carte text-sm text-slate-600">Les modules de votre rôle arrivent aux étapes suivantes (parc, factures, espace client).</p>}
      </section>
    </main>
  );
}
