export type Ligne = { designation: string; quantite: number; unite: string; prix_unitaire: number };
export function totaux(lignes: Ligne[], remisePct: number, mobilisation: number, tva18: boolean) {
  const brut = lignes.reduce((s, l) => s + l.quantite * l.prix_unitaire, 0);
  const remise = Math.round((brut * remisePct) / 100);
  const ht = brut - remise + mobilisation;
  const tva = tva18 ? Math.round(ht * 0.18) : 0;
  return { sous_total: brut, remise_montant: remise, ht, tva, total: ht + tva };
}
export const fcfa = (n: number | null | undefined) => n == null ? "—" : Math.round(n).toLocaleString("fr-FR") + " FCFA";
export const dateFr = (d: string | null) => d ? new Date(d).toLocaleDateString("fr-FR") : "—";
// Programme Grands Comptes : 5 % après 10 locations, 10 % après 25
export const remiseFidelite = (n: number) => (n >= 25 ? 10 : n >= 10 ? 5 : 0);
export const niveauFidelite = (n: number) => (n >= 25 ? "diamant" : n >= 10 ? "platine" : "or");
