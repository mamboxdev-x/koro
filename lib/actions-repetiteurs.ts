"use server";

import { revalidatePath } from "next/cache";
import { session } from "@/lib/session";
import { MATIERES, NIVEAUX } from "@/lib/seances";
import { COMMUNES, TELEPHONE, type Mode } from "@/lib/repetiteurs";
import type { Etat } from "@/lib/actions";

const texte = (f: FormData, cle: string) => String(f.get(cle) ?? "").trim();
const liste = (f: FormData, cle: string, permis: readonly string[], max: number) =>
  [...new Set(f.getAll(cle).map(String))].filter((v) => permis.includes(v)).slice(0, max);

export async function enregistrerProfil(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s || s.profil.role !== "repetiteur") return { erreur: "Réservé aux répétiteurs." };

  const bio = texte(f, "bio");
  const etudes = texte(f, "etudes");
  const matieres = liste(f, "matieres", MATIERES, 6);
  const niveaux = liste(f, "niveaux", NIVEAUX, 8);
  const communes = liste(f, "communes", COMMUNES, 8);
  const a_domicile = f.get("a_domicile") === "on";
  const en_ligne = f.get("en_ligne") === "on";
  const tarifBrut = texte(f, "tarif_heure");
  const experienceBrute = texte(f, "experience_ans");
  const telephone = texte(f, "telephone");
  const publie = f.get("publie") === "on";

  const tarif = tarifBrut ? Number(tarifBrut) : null;
  const experience = experienceBrute ? Number(experienceBrute) : null;

  if (bio.length > 1200) return { erreur: "La présentation fait 1 200 caractères au maximum." };
  if (etudes.length > 160) return { erreur: "Le champ « études » est trop long." };
  if (tarif !== null && (!Number.isInteger(tarif) || tarif < 500 || tarif > 100000)) return { erreur: "Tarif entre 500 et 100 000 F CFA." };
  if (experience !== null && (!Number.isInteger(experience) || experience < 0 || experience > 50)) return { erreur: "Expérience invalide." };
  if (!a_domicile && !en_ligne) return { erreur: "Choisis au moins un mode : à domicile ou en ligne." };
  if (telephone && !TELEPHONE.test(telephone)) return { erreur: "Numéro de téléphone invalide." };
  if (publie) {
    if (bio.length < 60) return { erreur: "Pour être visible, présente-toi en 60 caractères au moins." };
    if (!etudes) return { erreur: "Pour être visible, indique tes études ou ton diplôme." };
    if (!matieres.length || !niveaux.length) return { erreur: "Pour être visible, choisis au moins une matière et un niveau." };
    if (a_domicile && !communes.length) return { erreur: "Indique les communes où tu peux te déplacer." };
    if (!telephone) return { erreur: "Pour être visible, indique ton téléphone (montré seulement aux familles que tu acceptes)." };
  }

  const { error } = await s.supabase.from("profils_repetiteurs").upsert({
    id: s.user.id,
    bio,
    etudes,
    matieres,
    niveaux,
    communes,
    a_domicile,
    en_ligne,
    tarif_heure: tarif,
    experience_ans: experience,
    publie,
    mis_a_jour: new Date().toISOString(),
  });
  if (error) return { erreur: "Enregistrement impossible. Réessaie." };

  if (telephone) {
    const { error: e2 } = await s.supabase.from("contacts_repetiteurs").upsert({ id: s.user.id, telephone });
    if (e2) return { erreur: "Profil enregistré, mais le téléphone n'a pas pu l'être." };
  }

  revalidatePath("/profil");
  revalidatePath("/repetiteurs");
  return {
    ok: publie
      ? s.profil.verifie
        ? "Profil enregistré. Les familles peuvent te trouver."
        : "Profil enregistré. Il sera visible dès que l'équipe Kôrô l'aura vérifié."
      : "Profil enregistré (non visible pour l'instant).",
  };
}

export async function envoyerDemande(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s) return { erreur: "Connecte-toi pour envoyer une demande." };
  if (s.profil.role !== "eleve" && s.profil.role !== "parent") return { erreur: "Seuls les élèves et les parents envoient des demandes." };

  const repetiteur_id = texte(f, "repetiteur_id");
  const matiere = texte(f, "matiere");
  const niveau = texte(f, "niveau");
  const mode = texte(f, "mode") as Mode;
  const commune = texte(f, "commune");
  const message = texte(f, "message");
  const telephone = texte(f, "telephone");

  if (!/^[0-9a-f-]{36}$/i.test(repetiteur_id)) return { erreur: "Répétiteur introuvable." };
  if (!(MATIERES as readonly string[]).includes(matiere)) return { erreur: "Choisis la matière." };
  if (!(NIVEAUX as readonly string[]).includes(niveau)) return { erreur: "Choisis le niveau." };
  if (!["domicile", "en_ligne", "les_deux"].includes(mode)) return { erreur: "Choisis le mode de cours." };
  if (mode !== "en_ligne" && !(COMMUNES as readonly string[]).includes(commune)) return { erreur: "Indique ta commune pour un cours à domicile." };
  if (message.length < 10 || message.length > 1000) return { erreur: "Explique ton besoin en 10 à 1 000 caractères." };
  if (!TELEPHONE.test(telephone)) return { erreur: "Numéro de téléphone invalide." };

  const { error } = await s.supabase.from("demandes").insert({
    famille_id: s.user.id,
    repetiteur_id,
    matiere,
    niveau,
    mode,
    commune: mode === "en_ligne" ? null : commune,
    message,
    telephone,
  });
  if (error) {
    if (error.message.includes("déjà en attente")) return { erreur: "Tu as déjà une demande en attente avec ce répétiteur." };
    if (error.message.includes("Trop de demandes")) return { erreur: "Tu as envoyé beaucoup de demandes aujourd'hui. Réessaie demain." };
    return { erreur: "Envoi impossible pour le moment." };
  }
  revalidatePath("/tableau-de-bord");
  return { ok: "Demande envoyée. Tu verras sa réponse dans ton espace." };
}

export async function repondreDemande(id: string, accepter: boolean) {
  const s = await session();
  if (!s || s.profil.role !== "repetiteur") return;
  await s.supabase
    .from("demandes")
    .update({ statut: accepter ? "acceptee" : "refusee" })
    .eq("id", id)
    .eq("repetiteur_id", s.user.id);
  revalidatePath("/tableau-de-bord");
}

export async function annulerDemande(id: string) {
  const s = await session();
  if (!s) return;
  await s.supabase.from("demandes").update({ statut: "annulee" }).eq("id", id).eq("famille_id", s.user.id);
  revalidatePath("/tableau-de-bord");
}

export async function verifierRepetiteur(id: string, verifie: boolean) {
  const s = await session();
  if (!s || s.profil.role !== "admin") return;
  await s.supabase.rpc("verifier_repetiteur", { p_id: id, p_verifie: verifie });
  revalidatePath("/admin");
  revalidatePath("/repetiteurs");
}
