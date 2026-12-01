# Kôrô

Plateforme de soutien scolaire pour la Côte d'Ivoire : répétiteurs, élèves et parents.
Les cours en ligne se font **dans** la plateforme (classe vidéo intégrée, mode économie de data).

## Stack
Next.js 15 (App Router) · Supabase (Postgres, Auth, RLS) · LiveKit (classe vidéo) · Vercel.

## Ce qui existe (v0.1)
- Inscription / connexion avec rôle : élève, répétiteur, parent (le rôle admin ne peut pas être choisi).
- Le répétiteur programme une séance et reçoit un **code à 6 caractères** (sans I, O, 0, 1).
- L'élève rejoint la séance avec ce code.
- **Classe intégrée** (ouverte 15 min avant, jusqu'à 30 min après la fin) :
  vidéo, micro, partage d'écran (répétiteur), main levée, discussion écrite, liste des présents.
- **Mode économie de data** (activé par défaut) : on reçoit le son et l'écran partagé, aucune caméra.
- Accès contrôlé : seul le répétiteur de la séance et ses élèves inscrits reçoivent un jeton LiveKit.

## Mise en route
1. Supabase : créer un projet, puis lancer `supabase/migrations/0001_socle.sql` dans l'éditeur SQL.
2. LiveKit Cloud : créer un projet (formule gratuite « Build »), récupérer l'URL `wss://…`, la clé et le secret.
3. Copier `.env.example` en `.env.local` et remplir. Sur Vercel, mettre les mêmes variables.
4. `npm install` puis `npm run dev`.

Le secret LiveKit et les clés restent côté serveur ; jamais de clé `service_role` dans le projet.

## Prochaines étapes
- Profils publics des répétiteurs + vérification par un admin, recherche par matière / commune.
- Réservation de séances (à domicile ou en ligne) et paiement Mobile Money.
- Suivi des compétences par matière, espace parent.
