# Kôrô

Plateforme de cours à domicile pour la Côte d'Ivoire. Les familles trouvent un répétiteur vérifié
(matière, niveau, commune), lui envoient une demande, puis choisissent ensemble : cours à la maison ou en ligne.
Les cours en ligne se font **dans** la plateforme (classe vidéo intégrée, mode économie de data).

## Stack
Next.js 15 (App Router) · Supabase (Postgres, Auth, RLS) · LiveKit (classe vidéo) · Vercel.

## Ce qui existe (v0.2)
- **Profil répétiteur** : présentation, études, matières, niveaux, communes, domicile / en ligne, tarif indicatif.
  Visible dans la recherche seulement après **vérification par un admin** (`/admin`).
- **Recherche publique** `/repetiteurs` (matière, niveau, commune, mode) et fiche de chaque répétiteur.
- **Demandes de cours** : la famille écrit son besoin ; le répétiteur accepte ou refuse.
  À l'acceptation, chacun voit le téléphone de l'autre (le téléphone du répétiteur n'est jamais public).
  Anti-abus : 10 demandes par jour, une seule en attente par répétiteur.

- Inscription / connexion avec rôle : élève, répétiteur, parent (le rôle admin ne peut pas être choisi).
- Le répétiteur programme une séance et reçoit un **code à 6 caractères** (sans I, O, 0, 1).
- L'élève rejoint la séance avec ce code.
- **Classe intégrée** (ouverte 15 min avant, jusqu'à 30 min après la fin) :
  vidéo, micro, partage d'écran (répétiteur), main levée, discussion écrite, liste des présents.
- **Mode économie de data** (activé par défaut) : on reçoit le son et l'écran partagé, aucune caméra.
- Accès contrôlé : seul le répétiteur de la séance et ses élèves inscrits reçoivent un jeton LiveKit.

## Mise en route
1. Supabase : créer un projet, puis lancer `0001_socle.sql` puis `0002_repetiteurs_demandes.sql` dans l'éditeur SQL.
   Pour devenir admin : `update profils set role = 'admin' where id = '<ton id>';` dans l'éditeur SQL.
2. LiveKit Cloud : créer un projet (formule gratuite « Build »), récupérer l'URL `wss://…`, la clé et le secret.
3. Copier `.env.example` en `.env.local` et remplir. Sur Vercel, mettre les mêmes variables.
4. `npm install` puis `npm run dev`.

Le secret LiveKit et les clés restent côté serveur ; jamais de clé `service_role` dans le projet.

## Prochaines étapes
- Avis des familles après les cours, photo de profil.
- Paiement Mobile Money.
- Suivi des compétences par matière, espace parent.
