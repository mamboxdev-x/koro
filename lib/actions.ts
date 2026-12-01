"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { session } from "@/lib/session";
import { MATIERES, NIVEAUX, nouveauCode } from "@/lib/seances";

export type Etat = { erreur?: string; ok?: string } | undefined;

const texte = (f: FormData, cle: string) => String(f.get(cle) ?? "").trim();

export async function inscrire(_: Etat, f: FormData): Promise<Etat> {
  const nom = texte(f, "nom");
  const email = texte(f, "email").toLowerCase();
  const motDePasse = String(f.get("mot_de_passe") ?? "");
  const role = texte(f, "role");

  if (nom.length < 2 || nom.length > 80) return { erreur: "Indique ton nom (2 à 80 caractères)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erreur: "Adresse e-mail invalide." };
  if (motDePasse.length < 8) return { erreur: "Le mot de passe doit faire au moins 8 caractères." };
  if (!["eleve", "parent", "repetiteur"].includes(role)) return { erreur: "Choisis qui tu es." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: motDePasse,
    options: { data: { nom, role } },
  });
  if (error) return { erreur: "Inscription impossible. Cette adresse est peut-être déjà utilisée." };
  if (!data.session) return { ok: "Compte créé. Ouvre l'e-mail de confirmation, puis connecte-toi." };
  redirect("/tableau-de-bord");
}

export async function connecter(_: Etat, f: FormData): Promise<Etat> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: texte(f, "email").toLowerCase(),
    password: String(f.get("mot_de_passe") ?? ""),
  });
  if (error) return { erreur: "E-mail ou mot de passe incorrect." };
  redirect("/tableau-de-bord");
}

export async function deconnecter() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function creerSeance(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s || s.profil.role !== "repetiteur") return { erreur: "Réservé aux répétiteurs." };

  const titre = texte(f, "titre");
  const matiere = texte(f, "matiere");
  const niveau = texte(f, "niveau");
  const duree = Number(f.get("duree_min"));
  // Le champ date arrive en heure d'Abidjan (UTC+0) : on l'interprète comme tel.
  const debut = new Date(`${texte(f, "debut")}:00Z`);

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
