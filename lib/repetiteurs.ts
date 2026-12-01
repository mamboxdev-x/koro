export const COMMUNES = [
  "Abobo",
  "Adjamé",
  "Attécoubé",
  "Cocody",
  "Koumassi",
  "Marcory",
  "Plateau",
  "Port-Bouët",
  "Treichville",
  "Yopougon",
  "Bingerville",
  "Songon",
  "Anyama",
  "Grand-Bassam",
  "Bouaké",
  "Yamoussoukro",
  "San-Pédro",
  "Daloa",
  "Korhogo",
  "Man",
] as const;

export type ProfilRepetiteur = {
  id: string;
  bio: string;
  etudes: string;
  matieres: string[];
  niveaux: string[];
  communes: string[];
  a_domicile: boolean;
  en_ligne: boolean;
  tarif_heure: number | null;
  experience_ans: number | null;
  publie: boolean;
};

export type FicheRepetiteur = ProfilRepetiteur & { profils: { nom: string; verifie: boolean } | null };

export const COLONNES_FICHE =
  "id, bio, etudes, matieres, niveaux, communes, a_domicile, en_ligne, tarif_heure, experience_ans, publie, profils!inner(nom, verifie)";

export const MODES = { domicile: "À domicile", en_ligne: "En ligne", les_deux: "Les deux" } as const;
export type Mode = keyof typeof MODES;

export const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} F CFA`;

export function modesTexte(r: Pick<ProfilRepetiteur, "a_domicile" | "en_ligne">) {
  if (r.a_domicile && r.en_ligne) return "À domicile ou en ligne";
  if (r.a_domicile) return "À domicile";
  return "En ligne";
}

export const TELEPHONE = /^\+?[0-9 ]{8,20}$/;
