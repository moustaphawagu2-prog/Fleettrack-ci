export const CLAUSES: Record<string, { titre: string; texte: string }> = {
  chauffeur: { titre: "Mise à disposition d'un chauffeur", texte: "Le loueur met à disposition un chauffeur qualifié. Le locataire veille à ses conditions de travail sur le chantier." },
  entretien: { titre: "Entretien", texte: "L'entretien courant est à la charge du loueur. Les réparations dues à une mauvaise utilisation sont à la charge du locataire." },
  carburant: { titre: "Carburant", texte: "Le carburant est à la charge du locataire, sauf mention contraire sur la facture." },
  gardiennage: { titre: "Gardiennage", texte: "Le locataire assure le gardiennage du matériel sur le chantier et en répond en cas de vol ou de dégradation." },
  assurance: { titre: "Assurance", texte: "Le matériel est couvert par l'assurance du loueur. Le locataire répond des dommages non couverts." },
  penalites: { titre: "Pénalités de retard", texte: "Tout retard de paiement entraîne des pénalités de retard, exigibles de plein droit dès le lendemain de l'échéance." },
};
export const JURIDICTION = "Tout litige relève de la compétence exclusive des tribunaux d'Abidjan.";
