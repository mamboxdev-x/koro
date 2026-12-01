export type Seance = {
  id: string;
  repetiteur_id: string;
  titre: string;
  matiere: string;
  niveau: string | null;
  debut: string;
  duree_min: number;
  code: string;
  statut: "prevue" | "annulee";
};

export const MATIERES = [
  "Mathématiques",
  "Français",
  "Anglais",
  "Physique-Chimie",
  "SVT",
  "Histoire-Géographie",
  "Philosophie",
  "Espagnol",
  "Allemand",
  "Informatique",
] as const;

export const NIVEAUX = ["CP–CM2", "6e–5e", "4e–3e (BEPC)", "2nde", "1ère", "Terminale (BAC)", "Concours", "Université"] as const;

/** On peut entrer dans la classe 15 min avant le début et jusqu'à 30 min après la fin prévue. */
export const AVANCE_MIN = 15;
export const RETARD_MIN = 30;

export function fenetreClasse(s: Pick<Seance, "debut" | "duree_min">, maintenant = Date.now()) {
  const debut = new Date(s.debut).getTime();
  const ouverture = debut - AVANCE_MIN * 60_000;
  const fermeture = debut + (s.duree_min + RETARD_MIN) * 60_000;
  if (maintenant < ouverture) return { etat: "bientot" as const, ouverture };
  if (maintenant > fermeture) return { etat: "terminee" as const, ouverture };
  return { etat: "ouverte" as const, ouverture };
}

const fmt = new Intl.DateTimeFormat("fr-CI", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Abidjan",
});
export const dateSeance = (iso: string) => fmt.format(new Date(iso));

// Sans I, O, 0, 1 : impossible de les confondre en le dictant au téléphone.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function nouveauCode() {
  const octets = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(octets, (o) => ALPHABET[o % ALPHABET.length]).join("");
}
