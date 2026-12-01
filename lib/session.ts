import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Role = "eleve" | "parent" | "repetiteur" | "admin";
export type Profil = { id: string; nom: string; role: Role; verifie: boolean };

export const LIBELLES_ROLE: Record<Role, string> = {
  eleve: "Élève",
  parent: "Parent",
  repetiteur: "Répétiteur",
  admin: "Administration",
};

/** Utilisateur connecté et son profil, ou null. */
export const session = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profil } = await supabase
    .from("profils")
    .select("id, nom, role, verifie")
    .eq("id", user.id)
    .single<Profil>();
  if (!profil) return null;
  return { supabase, user, profil };
});

export async function sessionObligatoire(retour = "/tableau-de-bord") {
  const s = await session();
  if (!s) redirect(`/connexion?next=${encodeURIComponent(retour)}`);
  return s;
}
