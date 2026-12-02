"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { session } from "@/lib/session";
import { MATIERES, NIVEAUX, nouveauCode } from "@/lib/seances";
import {
  CGU_VERSION,
  MOT_DE_PASSE_MIN,
  ipClient,
  limiteAtteinte,
  motDePasseCompromis,
  noterTentatives,
  safeNext,
} from "@/lib/securite";
import { SITE_URL } from "@/lib/site";

export type Etat = { erreur?: string; ok?: string } | undefined;

const texte = (f: FormData, cle: string) => String(f.get(cle) ?? "").trim();

// Adresse utilisée dans les liens des e-mails : fixe en production (jamais tirée
// d'un en-tête que le visiteur pourrait falsifier), locale en développement.
async function origine() {
  if (process.env.NODE_ENV === "production") return SITE_URL;
  const h = await headers();
  return `http://${h.get("host") ?? "localhost:3000"}`;
}

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const trop = (minutes: number) =>
  `Trop d'essais en peu de temps depuis cette connexion. Réessaie dans ${minutes} minutes, ou passe par une autre connexion (wifi ou données mobiles).`;

function verifierMotDePasse(motDePasse: string): string | null {
  if (motDePasse.length < MOT_DE_PASSE_MIN) return `Le mot de passe doit faire au moins ${MOT_DE_PASSE_MIN} caractères.`;
  if (motDePasse.length > 72) return "Le mot de passe doit faire au plus 72 caractères.";
  return null;
}

export async function inscrire(_: Etat, f: FormData): Promise<Etat> {
  const nom = texte(f, "nom");
  const email = texte(f, "email").toLowerCase();
  const motDePasse = String(f.get("mot_de_passe") ?? "");
  const role = texte(f, "role");
  const next = safeNext(texte(f, "next"), "/tableau-de-bord");

  if (nom.length < 2 || nom.length > 80) return { erreur: "Indique ton nom (2 à 80 caractères)." };
  if (!EMAIL_OK.test(email)) return { erreur: "Adresse e-mail invalide." };
  const faible = verifierMotDePasse(motDePasse);
  if (faible) return { erreur: faible };
  if (!["eleve", "parent", "repetiteur"].includes(role)) return { erreur: "Choisis qui tu es." };
  if (f.get("accepte_cgu") !== "on")
    return { erreur: "Accepte les conditions d'utilisation et la politique de confidentialité pour continuer." };

  // Un mot de passe refusé ne compte pas comme un essai : on vérifie d'abord, on compte ensuite.
  if (await motDePasseCompromis(motDePasse))
    return {
      erreur:
        "Ce mot de passe est connu des pirates : il figure dans une fuite de données d'un autre site. Choisis-en un autre, par exemple une petite phrase.",
    };

  const supabase = await createClient();
  // Beaucoup de familles partagent la même adresse internet (opérateur mobile, cybercafé, école) :
  // la limite par connexion reste large, la limite par e-mail est plus stricte.
  const cles = [`inscription:ip:${await ipClient()}`, `inscription:email:${email}`];
  if (
    await limiteAtteinte(supabase, [
      { cle: cles[0], max: 20, minutes: 60 },
      { cle: cles[1], max: 5, minutes: 60 },
    ])
  )
    return { erreur: trop(60) };
  await noterTentatives(supabase, cles);

  const { data, error } = await supabase.auth.signUp({
    email,
    password: motDePasse,
    options: {
      data: { nom, role, cgu_version: CGU_VERSION },
      emailRedirectTo: `${await origine()}/auth/callback?source=inscription&next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    if (/registered|exists/i.test(error.message)) return { erreur: "Un compte existe déjà avec cet e-mail. Connecte-toi." };
    return { erreur: "L'inscription a échoué. Réessaie dans un instant." };
  }
  if (data.session) redirect(next);
  return { ok: `Compte créé. Un e-mail de confirmation a été envoyé à ${email} : ouvre-le pour activer ton compte.` };
}

export async function connecter(_: Etat, f: FormData): Promise<Etat> {
  const email = texte(f, "email").toLowerCase();
  const motDePasse = String(f.get("mot_de_passe") ?? "");
  const next = safeNext(texte(f, "next"), "/tableau-de-bord");
  if (!EMAIL_OK.test(email) || !motDePasse) return { erreur: "E-mail ou mot de passe incorrect." };

  const supabase = await createClient();
  const cles = [`connexion:ip:${await ipClient()}`, `connexion:email:${email}`];
  // Seuls les échecs comptent : 30 par connexion en 10 min, 8 par compte en 15 min.
  if (
    await limiteAtteinte(supabase, [
      { cle: cles[0], max: 30, minutes: 10 },
      { cle: cles[1], max: 8, minutes: 15 },
    ])
  )
    return { erreur: `${trop(15)} Mot de passe oublié ? Utilise « Mot de passe oublié ».` };

  const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
  if (error) {
    if (/confirm/i.test(error.message)) return { erreur: "Confirme d'abord ton adresse e-mail (lien reçu par mail)." };
    await noterTentatives(supabase, cles);
    return { erreur: "E-mail ou mot de passe incorrect." };
  }
  revalidatePath("/", "layout");
  redirect(next);
}

export async function deconnecter() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function demanderReinitialisation(_: Etat, f: FormData): Promise<Etat> {
  const email = texte(f, "email").toLowerCase();
  if (!EMAIL_OK.test(email)) return { erreur: "Adresse e-mail invalide." };

  const supabase = await createClient();
  const cles = [`reset:ip:${await ipClient()}`, `reset:email:${email}`];
  if (
    await limiteAtteinte(supabase, [
      { cle: cles[0], max: 15, minutes: 60 },
      { cle: cles[1], max: 3, minutes: 60 },
    ])
  )
    return { erreur: trop(60) };
  await noterTentatives(supabase, cles);

  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origine()}/auth/callback?next=${encodeURIComponent("/mot-de-passe/nouveau")}`,
  });
  // Même réponse que le compte existe ou non.
  return { ok: `Si un compte existe pour ${email}, un lien pour choisir un nouveau mot de passe vient d'être envoyé.` };
}

export async function nouveauMotDePasse(_: Etat, f: FormData): Promise<Etat> {
  const motDePasse = String(f.get("mot_de_passe") ?? "");
  const confirmation = String(f.get("confirmation") ?? "");
  const faible = verifierMotDePasse(motDePasse);
  if (faible) return { erreur: faible };
  if (motDePasse !== confirmation) return { erreur: "Les deux mots de passe ne sont pas identiques." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { erreur: "Lien expiré. Redemande un lien depuis « Mot de passe oublié »." };

  if (await motDePasseCompromis(motDePasse))
    return { erreur: "Ce mot de passe figure dans une fuite de données connue. Choisis-en un autre." };

  const { error } = await supabase.auth.updateUser({ password: motDePasse });
  if (error) {
    if (/different|same/i.test(error.message)) return { erreur: "Choisis un mot de passe différent de l'ancien." };
    return { erreur: "Modification impossible. Réessaie dans un instant." };
  }
  revalidatePath("/", "layout");
  redirect("/tableau-de-bord?mdp=1");
}

export async function creerSeance(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s || s.profil.role !== "repetiteur") return { erreur: "Réservé aux répétiteurs." };

  const titre = texte(f, "titre");
  const matiere = texte(f, "matiere");
  const niveau = texte(f, "niveau");
  const duree = Number(f.get("duree_min"));
  // Le champ date est à l'heure de l'appareil : on applique son décalage (Abidjan = 0, Paris = -60 l'hiver).
  const decalage = Number(texte(f, "decalage"));
  const decalageOk = texte(f, "decalage") !== "" && Number.isInteger(decalage) && Math.abs(decalage) <= 840;
  const debut = new Date(new Date(`${texte(f, "debut")}:00Z`).getTime() + (decalageOk ? decalage : 0) * 60_000);

  if (titre.length < 3 || titre.length > 120) return { erreur: "Le titre doit faire entre 3 et 120 caractères." };
  if (!(MATIERES as readonly string[]).includes(matiere)) return { erreur: "Choisis une matière." };
  if (niveau && !(NIVEAUX as readonly string[]).includes(niveau)) return { erreur: "Niveau inconnu." };
  if (![30, 45, 60, 90, 120].includes(duree)) return { erreur: "Durée invalide." };
  if (Number.isNaN(debut.getTime())) return { erreur: "Date de début invalide." };
  if (debut.getTime() < Date.now() - 60 * 60_000) return { erreur: "La séance ne peut pas commencer dans le passé." };

  for (let essai = 0; essai < 3; essai++) {
    const { data, error } = await s.supabase
      .from("seances")
      .insert({
        repetiteur_id: s.user.id,
        titre,
        matiere,
        niveau: niveau || null,
        debut: debut.toISOString(),
        duree_min: duree,
        code: nouveauCode(),
      })
      .select("id")
      .single();
    if (!error && data) {
      revalidatePath("/tableau-de-bord");
      redirect(`/seance/${data.id}`);
    }
    if (error?.code !== "23505") return { erreur: "Création impossible pour le moment. Réessaie." };
  }
  return { erreur: "Création impossible pour le moment. Réessaie." };
}

export async function rejoindreAvecCode(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s || s.profil.role !== "eleve") return { erreur: "Réservé aux élèves." };
  const code = texte(f, "code").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length !== 6) return { erreur: "Le code fait 6 caractères." };
  const { data, error } = await s.supabase.rpc("rejoindre_seance", { p_code: code });
  if (error || !data) return { erreur: "Code inconnu, ou la séance est déjà terminée." };
  revalidatePath("/tableau-de-bord");
  redirect(`/seance/${data}`);
}

export async function annulerSeance(id: string) {
  const s = await session();
  if (!s || s.profil.role !== "repetiteur") return;
  await s.supabase.from("seances").update({ statut: "annulee" }).eq("id", id).eq("repetiteur_id", s.user.id);
  revalidatePath(`/seance/${id}`);
  revalidatePath("/tableau-de-bord");
}
