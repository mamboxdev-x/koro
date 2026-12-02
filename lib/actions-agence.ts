"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { session } from "@/lib/session";
import { MATIERES, NIVEAUX } from "@/lib/seances";
import { COMMUNES, TELEPHONE } from "@/lib/repetiteurs";
import type { Etat } from "@/lib/actions";
import { versAbidjan } from "@/lib/emploi";

const texte = (f: FormData, cle: string) => String(f.get(cle) ?? "").trim();
const UUID = /^[0-9a-f-]{36}$/i;

// Famille ------------------------------------------------------------------------------

export async function creerBesoin(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s) return { erreur: "Connecte-toi pour envoyer ton besoin." };
  if (s.profil.role !== "eleve" && s.profil.role !== "parent") return { erreur: "Réservé aux comptes élève ou parent." };

  const eleve_prenom = texte(f, "eleve_prenom");
  const niveau = texte(f, "niveau");
  const matieres = [...new Set(f.getAll("matieres").map(String))].filter((m) => (MATIERES as readonly string[]).includes(m)).slice(0, 3);
  const mode = texte(f, "mode");
  const commune = texte(f, "commune");
  const quartier = texte(f, "quartier");
  const budgetBrut = texte(f, "budget_seance");
  const creneaux = texte(f, "creneaux");
  const objectif = texte(f, "objectif");
  const telephone = texte(f, "telephone");
  const budget = budgetBrut ? Number(budgetBrut) : null;

  if (eleve_prenom.length < 2 || eleve_prenom.length > 40) return { erreur: "Indique le prénom de l'élève." };
  if (!(NIVEAUX as readonly string[]).includes(niveau)) return { erreur: "Choisis la classe." };
  if (!matieres.length) return { erreur: "Choisis au moins une matière (3 au maximum)." };
  if (!["domicile", "en_ligne", "les_deux"].includes(mode)) return { erreur: "Choisis : à la maison, en ligne, ou les deux." };
  if (mode !== "en_ligne" && !(COMMUNES as readonly string[]).includes(commune)) return { erreur: "Indique ta commune pour les cours à la maison." };
  if (quartier.length > 80) return { erreur: "Le quartier est trop long." };
  if (budget !== null && (!Number.isInteger(budget) || budget < 1000 || budget > 100000)) return { erreur: "Budget par séance entre 1 000 et 100 000 F CFA." };
  if (creneaux.length < 3 || creneaux.length > 300) return { erreur: "Indique les jours et heures qui vous arrangent." };
  if (objectif.length < 10 || objectif.length > 1000) return { erreur: "Décris le besoin en 10 à 1 000 caractères." };
  if (!TELEPHONE.test(telephone)) return { erreur: "Numéro de téléphone invalide." };

  const { error } = await s.supabase.from("besoins").insert({
    famille_id: s.user.id,
    eleve_prenom,
    niveau,
    matieres,
    mode,
    commune: mode === "en_ligne" ? null : commune,
    quartier: mode === "en_ligne" || !quartier ? null : quartier,
    budget_seance: budget,
    creneaux,
    objectif,
    telephone,
  });
  if (error) {
    if (error.message.includes("Trop de besoins")) return { erreur: "Tu as déjà 3 demandes en cours. Attends nos propositions." };
    return { erreur: "Envoi impossible pour le moment. Réessaie." };
  }
  revalidatePath("/tableau-de-bord");
  redirect("/tableau-de-bord?besoin=1");
}

export async function annulerBesoin(id: string) {
  const s = await session();
  if (!s || !UUID.test(id)) return;
  await s.supabase.rpc("annuler_besoin", { p_besoin: id });
  revalidatePath("/tableau-de-bord");
}

export async function choisirRepetiteur(besoin: string, repetiteur: string) {
  const s = await session();
  if (!s || !UUID.test(besoin) || !UUID.test(repetiteur)) return;
  await s.supabase.rpc("choisir_repetiteur", { p_besoin: besoin, p_repetiteur: repetiteur });
  revalidatePath("/tableau-de-bord");
}

export async function demanderRemplacement(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s) return { erreur: "Connecte-toi." };
  const besoin = texte(f, "besoin_id");
  const raison = texte(f, "raison");
  if (!UUID.test(besoin)) return { erreur: "Demande introuvable." };
  if (raison.length < 5 || raison.length > 500) return { erreur: "Explique en quelques mots ce qui n'a pas marché." };
  const { error } = await s.supabase.rpc("demander_remplacement", { p_besoin: besoin, p_raison: raison });
  if (error) return { erreur: "Impossible d'envoyer la demande de remplacement." };
  revalidatePath("/tableau-de-bord");
  return { ok: "C'est noté. L'équipe Kôrô vous propose un autre répétiteur sous 72 heures." };
}

export async function laisserAvis(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s) return { erreur: "Connecte-toi." };
  const demande = texte(f, "demande_id");
  const note = Number(texte(f, "note"));
  const commentaire = texte(f, "commentaire");
  if (!UUID.test(demande)) return { erreur: "Cours introuvable." };
  if (!Number.isInteger(note) || note < 1 || note > 5) return { erreur: "Choisis une note de 1 à 5." };
  if (commentaire.length < 10 || commentaire.length > 800) return { erreur: "Ton avis doit faire entre 10 et 800 caractères." };
  const { error } = await s.supabase.rpc("laisser_avis", { p_demande: demande, p_note: note, p_commentaire: commentaire });
  if (error) {
    if (error.message.includes("premier cours")) return { erreur: "Tu pourras donner ton avis après le premier cours." };
    return { erreur: "Avis non enregistré. Réessaie." };
  }
  revalidatePath(`/suivi/${demande}`);
  return { ok: "Merci ! Ton avis aide les autres familles." };
}

// Répétiteur ----------------------------------------------------------------------------

export async function ajouterSuivi(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s || s.profil.role !== "repetiteur") return { erreur: "Réservé aux répétiteurs." };
  const demande = texte(f, "demande_id");
  const date = texte(f, "date_cours");
  const duree = Number(texte(f, "duree_min"));
  const matiere = texte(f, "matiere");
  const present = f.get("present") !== "absent";
  const points_forts = texte(f, "points_forts");
  const a_travailler = texte(f, "a_travailler");
  const devoirs = texte(f, "devoirs");

  if (!UUID.test(demande)) return { erreur: "Cours introuvable." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { erreur: "Date du cours invalide." };
  const jour = new Date(`${date}T12:00:00Z`).getTime();
  if (jour > Date.now() + 86400_000 || jour < Date.now() - 60 * 86400_000) return { erreur: "La date doit être dans les 60 derniers jours." };
  if (!Number.isInteger(duree) || duree < 15 || duree > 300) return { erreur: "Durée entre 15 et 300 minutes." };
  if (!(MATIERES as readonly string[]).includes(matiere)) return { erreur: "Choisis la matière." };

  const competences: { nom: string; niveau: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const nom = texte(f, `comp_${i}`);
    const niveau = Number(texte(f, `niv_${i}`));
    if (!nom) continue;
    if (nom.length < 2 || nom.length > 80) return { erreur: "Nom de compétence trop court ou trop long." };
    if (![1, 2, 3, 4].includes(niveau)) return { erreur: `Indique le niveau pour « ${nom} ».` };
    competences.push({ nom, niveau });
  }
  if (present && !competences.length) return { erreur: "Coche au moins une compétence travaillée et son niveau." };
  if (present && points_forts.length < 3 && a_travailler.length < 3) return { erreur: "Écris au moins un point fort ou un point à travailler." };
  if ([points_forts, a_travailler, devoirs].some((t) => t.length > 600)) return { erreur: "600 caractères au maximum par champ." };

  const { error } = await s.supabase.from("suivis").insert({
    demande_id: demande,
    repetiteur_id: s.user.id,
    date_cours: date,
    duree_min: duree,
    matiere,
    present,
    competences: present ? competences : [],
    points_forts,
    a_travailler,
    devoirs,
  });
  if (error) {
    if (error.message.includes("Trop de fiches")) return { erreur: "Trop de fiches aujourd'hui." };
    return { erreur: "Fiche non enregistrée. Vérifie la date et réessaie." };
  }
  revalidatePath(`/suivi/${demande}`);
  return { ok: "Fiche envoyée. La famille la voit tout de suite." };
}

// Administration -------------------------------------------------------------------------

export async function enregistrerVerification(id: string, f: FormData) {
  const s = await session();
  if (!s || s.profil.role !== "admin" || !UUID.test(id)) return;
  const c = (k: string) => f.get(k) === "on";
  await s.supabase.rpc("admin_verification", {
    p_id: id,
    p_identite: c("identite"),
    p_diplome: c("diplome"),
    p_casier: c("casier"),
    p_references: c("references_ok"),
    p_test: c("test_matiere"),
  });
  revalidatePath("/admin");
  revalidatePath("/repetiteurs");
}

export async function proposer(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s || s.profil.role !== "admin") return { erreur: "Réservé à l'administration." };
  const besoin = texte(f, "besoin_id");
  const choisis = [...new Set(f.getAll("repetiteurs").map(String))].filter((x) => UUID.test(x)).slice(0, 3);
  if (!UUID.test(besoin)) return { erreur: "Besoin introuvable." };
  if (!choisis.length) return { erreur: "Coche entre 1 et 3 répétiteurs." };
  const mots = choisis.map((id) => texte(f, `mot_${id}`).slice(0, 300));
  const { error } = await s.supabase.rpc("proposer_repetiteurs", { p_besoin: besoin, p_repetiteurs: choisis, p_mots: mots });
  if (error) return { erreur: error.message.includes("non vérifié") ? "Un des répétiteurs n'est pas vérifié ou pas publié." : "Proposition impossible." };
  revalidatePath("/admin");
  return { ok: `${choisis.length} répétiteur${choisis.length > 1 ? "s" : ""} proposé${choisis.length > 1 ? "s" : ""} à la famille.` };
}

// Classe en ligne immédiate --------------------------------------------------------------

export async function ouvrirClasse(demande: string) {
  const s = await session();
  if (!s || s.profil.role !== "repetiteur" || !UUID.test(demande)) return;
  const { data, error } = await s.supabase.rpc("ouvrir_classe", { p_demande: demande });
  if (error || typeof data !== "string") redirect(`/suivi/${demande}?classe=erreur`);
  redirect(`/seance/${data}/classe`);
}

// Emploi du temps ------------------------------------------------------------------------

export async function ajouterCreneau(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s || s.profil.role !== "repetiteur") return { erreur: "Réservé au répétiteur." };
  const demande = texte(f, "demande_id");
  const jour = Number(texte(f, "jour"));
  const heure = texte(f, "heure");
  const dureeMin = Number(texte(f, "duree_min"));
  const mode = texte(f, "mode");
  const decalage = Number(texte(f, "decalage"));
  if (!UUID.test(demande)) return { erreur: "Cours introuvable." };
  if (!Number.isInteger(jour) || jour < 1 || jour > 7) return { erreur: "Choisis le jour." };
  if (!/^\d{2}:\d{2}$/.test(heure)) return { erreur: "Indique l'heure." };
  if (![30, 45, 60, 90, 120, 150, 180].includes(dureeMin)) return { erreur: "Choisis la durée." };
  if (mode !== "domicile" && mode !== "en_ligne") return { erreur: "À la maison ou en ligne ?" };
  const abj = versAbidjan(jour, heure, Number.isInteger(decalage) && Math.abs(decalage) <= 840 ? decalage : 0);
  if (abj.heure < "06:00" || abj.heure > "22:00") return { erreur: "Les cours se placent entre 6 h et 22 h (heure d'Abidjan)." };
  const { error } = await s.supabase.from("creneaux").insert({ demande_id: demande, jour: abj.jour, heure: abj.heure, duree_min: dureeMin, mode });
  if (error) return { erreur: error.message.includes("Trop de") ? "14 créneaux au maximum par cours." : "Créneau non enregistré." };
  revalidatePath(`/suivi/${demande}`);
  revalidatePath("/emploi-du-temps");
  return { ok: "Créneau ajouté à l'emploi du temps." };
}

export async function supprimerCreneau(id: string, demande: string) {
  const s = await session();
  if (!s || !UUID.test(id) || !UUID.test(demande)) return;
  await s.supabase.from("creneaux").delete().eq("id", id);
  revalidatePath(`/suivi/${demande}`);
  revalidatePath("/emploi-du-temps");
}

export async function annulerDate(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s) return { erreur: "Connecte-toi." };
  const creneau = texte(f, "creneau_id");
  const date = texte(f, "date_cours");
  const raison = texte(f, "raison");
  if (!UUID.test(creneau) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { erreur: "Cours introuvable." };
  if (raison.length < 3 || raison.length > 200) return { erreur: "Indique la raison en quelques mots." };
  const { error } = await s.supabase.from("creneaux_annules").insert({ creneau_id: creneau, date_cours: date, raison, par: s.user.id });
  if (error) return { erreur: error.code === "23505" ? "Ce cours est déjà annulé." : "Seuls les cours à venir peuvent être annulés." };
  revalidatePath("/emploi-du-temps");
  return { ok: "Cours annulé. L'autre personne le voit dans son emploi du temps." };
}

export async function retablirDate(creneau: string, date: string) {
  const s = await session();
  if (!s || !UUID.test(creneau) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  await s.supabase.from("creneaux_annules").delete().eq("creneau_id", creneau).eq("date_cours", date);
  revalidatePath("/emploi-du-temps");
}
