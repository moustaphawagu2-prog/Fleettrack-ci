export type Role = "client" | "chauffeur" | "comptable" | "gestionnaire" | "admin";
export const NIVEAU: Record<Role, number> = { client: 1, chauffeur: 2, comptable: 3, gestionnaire: 4, admin: 5 };
export const LIBELLE: Record<Role, string> = { client: "Client", chauffeur: "Chauffeur", comptable: "Comptable", gestionnaire: "Gestionnaire", admin: "Admin" };
// niveau minimum par préfixe de route (vérifié côté serveur dans le middleware)
export const ROUTES: [string, number][] = [["/utilisateurs", 5], ["/audit", 5], ["/parametres", 5],
  ["/reservations", 4], ["/rapports", 3], ["/mes-missions", 2], ["/temoignages", 5], ["/suivi", 4], ["/parc", 4], ["/clients", 4], ["/chauffeurs", 4], ["/devis", 3], ["/factures", 3], ["/contrats", 3], ["/mon-espace", 1], ["/dashboard", 1]];
