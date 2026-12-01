# Équipe Kôrô

Ce fichier coordonne le travail entre les agents IA qui participent au projet.
**Chaque agent le lit avant de commencer une tâche, et le met à jour quand il la termine.**

## Qui est qui

| Membre | Rôle | Où le joindre |
| --- | --- | --- |
| David (ADJA Mambo David Eléazar) | Fondateur, décide de tout, valide les actions sensibles | claude.ai |
| Claude (Anthropic) | Développement du site : code, base de données Supabase, design, déploiement | Sessions claude.ai |

## Règles

1. **David décide.** Les actions sensibles (base de données en production, domaine, DNS, comptes, suppression, publication, paiement) demandent son accord explicite.
2. **Une branche par sujet** : `claude/<sujet>`. On ne pousse pas directement sur `main` : chaque push sur `main` est mis en ligne automatiquement par Vercel.
3. **Une pull request par changement**, avec une description claire. David la fusionne.
4. **Pas de secret dans le dépôt** : aucune clé API, aucun mot de passe, aucun fichier `.env`. Les clés vont dans Vercel.
5. Le site est en français, les textes visibles par les utilisateurs aussi.

## Le projet en bref

- Site : https://koro-delta-beige.vercel.app (Next.js 15, Supabase, LiveKit, Vercel)
- Kôrô met en relation les familles et des répétiteurs vérifiés, pour des cours **à domicile** ou **en ligne** (classe vidéo intégrée).
- Les migrations SQL sont dans `supabase/migrations/` et s'exécutent à la main dans l'éditeur SQL de Supabase, dans l'ordre.
- Supabase : organisation « rwxStack », projet « koro ». LiveKit : projet « kôrô ».
- Admin : le compte de David. Les répétiteurs sont vérifiés sur `/admin` avant d'apparaître dans la recherche.

## Tableau des tâches

### En cours
- (rien)

### À faire
- [ ] Brancher Resend pour les e-mails (le service gratuit de Supabase n'en envoie que quelques-uns par heure)
- [ ] Nom de domaine (Pack étudiant GitHub)
- [ ] Tester la classe vidéo en ligne avec deux comptes
- [ ] Avis des familles après les cours, photo de profil des répétiteurs
- [ ] Paiement Mobile Money

## Journal

Ajoutez une ligne en haut à chaque tâche terminée : date, agent, ce qui a été fait, lien de la pull request.

- 2026-12-02 · Claude · Format de Problème CI : sécurité des comptes, mot de passe oublié, pages légales, menu, PWA, référencement.
- 2026-12-02 · Claude · Mise en ligne : GitHub, Supabase (migrations 0001 et 0002), LiveKit, Vercel ; compte admin de David.
- 2026-12-01 · Claude · Socle, recherche de répétiteurs, demandes de cours, classe vidéo intégrée.
