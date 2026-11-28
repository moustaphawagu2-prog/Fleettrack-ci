# FleetTrack CI — Étape 1 (Auth + Rôles + Utilisateurs)

## Installation
1. Créez un projet sur supabase.com. Dans **SQL Editor**, exécutez `sql/01` à `sql/07`.
2. **Authentication > Users > Add user** : `admin@fleettrack.ci` + mot de passe fort (cochez « Auto confirm »).
3. Exécutez le bloc « Seed » commenté en bas du fichier 01 avec l'UUID de ce compte (PIN initial 1234, à changer à la première connexion).
4. `cp .env.example .env.local` et remplissez les 4 variables (Project Settings > API). `PIN_COOKIE_SECRET` : `openssl rand -hex 32`.
5. `npm install && npm run dev` → http://localhost:3000

## Déploiement Vercel
Importez le dépôt, ajoutez les 4 variables d'environnement, déployez, puis ajoutez votre domaine. Activez les sauvegardes quotidiennes dans Supabase (Database > Backups).

## Ce qui est livré
Connexion email + mot de passe puis PIN (blocage 30 s après 3 erreurs), changement de PIN obligatoire, middleware par niveau (N1–N5), page Utilisateurs (Admin), journal d'audit (table remplie à chaque connexion). Étape 2 : parc (camions 6/10/12 roues, engins, filtres, calculateur). Prochaines étapes : devis/factures/contrats (PDF A4), espace client.

## Étape 3 (livrée)
Clients, chauffeurs, paramètres entreprise (en-tête/pied des PDF), devis -> facture proforma -> facture définitive -> contrat, total en lettres,
TVA 18 % activable, remise automatique Grands Comptes (5 % dès 10 locations, 10 % dès 25) et badge Or/Platine/Diamant, relance WhatsApp des factures en retard,
signatures horodatées, PDF A4 côté serveur (`/api/pdf/...`), espace client minimal (`/mon-espace`).
Renseignez d'abord **Paramètres** (nom, RCCM, NCC, banque) avant d'imprimer un PDF.
Non livré : suivi GPS, rapports Prestige, pages publiques / démo, import-export JSON, logo et cachet dans les PDF, espace chauffeur, réservations/missions.

## Étape 4 (livrée)
Réservations (refus des chevauchements de dates sur un même camion), missions, espace chauffeur `/mes-missions` (checklist sortie/retour avec signature),
journal d'audit filtrable (rôle, date, texte) et demandes de démonstration, rapports mensuels (CA par client, flotte, échéances), page d'accueil publique (offres Starter / Business / Groupe) et page `/demo`.
Un compte créé avec le rôle **chauffeur** ou **client** crée automatiquement sa fiche chauffeur / client liée.
Non livré : suivi GPS, témoignages (à fournir par de vrais clients), export/import JSON, logo et cachet dans les PDF, photo des engins, anti-spam renforcé sur /demo.

## Étape 5 (livrée) : suivi GPS par l'application du chauffeur
Le chauffeur appuie sur « Partager ma position » pendant sa mission (une position toutes les 30 s, uniquement mission en cours). Page `/suivi` pour l'Admin et le Gestionnaire : dernière position, vitesse, carte OpenStreetMap, arrivée estimée si les coordonnées d'arrivée sont saisies dans la réservation (distance à vol d'oiseau à 40 km/h : estimation indicative).
Limite : une page web ne peut pas suivre en arrière-plan ; le téléphone doit rester déverrouillé, page ouverte, et la 4G disponible. Pour un suivi continu, il faudra une application mobile native ou des boîtiers GPS.
Planifiez `select purger_positions();` chaque nuit (suppression à 30 jours). Informez vos chauffeurs du partage de position.

## Étape 6 (livrée) : suivi côté client
Dans `/mon-espace`, le client voit ses camions en mission (position, fraîcheur du signal, arrivée estimée indicative, carte) via la fonction `suivi_client()` : il ne reçoit ni le nom du chauffeur ni de données internes.
Bouton « Demander une location » (traitement prioritaire pour les niveaux Platine et Diamant) ; les demandes apparaissent en tête de la page Réservations côté équipe.

## Étape 7 (livrée) : personnalisation par le client final
Rien n'est imposé : le logo et le cachet se téléversent dans **Paramètres** (PNG/JPEG, 2 Mo) et s'appliquent aux PDF, à la page de connexion et à l'accueil ; à défaut, le logo FleetTrack CI (`public/logo.jpg`) sert de valeur par défaut — remplacez ce fichier par votre propre marque.
Photos des camions et engins : à l'ajout ou via « Changer la photo » (PNG/JPEG/WebP, 4 Mo, contenu du fichier vérifié).
Témoignages : saisis par l'Admin du client, avec confirmation d'accord de l'auteur ; la section de l'accueil n'apparaît que s'il y a des avis publiés.
Le fichier `sql/07` crée le bucket public `assets` (Supabase Storage) : les images y sont lisibles par leur lien, jamais listables.
