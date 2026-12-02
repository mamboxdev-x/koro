// Modèle agence de Kôrô : besoins des familles, propositions, suivi par compétences, avis, vérification.
import type { Mode } from "@/lib/repetiteurs";

/** Compétences proposées par matière (le répétiteur peut aussi en écrire d'autres). */
export const COMPETENCES: Record<string, string[]> = {
  "Mathématiques": [
    "Calcul et fractions",
    "Équations et inéquations",
    "Fonctions",
    "Géométrie",
    "Statistiques et probabilités",
    "Suites",
    "Dérivées et limites",
    "Rédiger une démonstration",
  ],
  "Français": [
    "Lecture et compréhension",
    "Grammaire",
    "Orthographe",
    "Conjugaison",
    "Expression écrite",
    "Résumé de texte",
    "Commentaire composé",
    "Dissertation",
  ],
  "Anglais": ["Compréhension écrite", "Compréhension orale", "Grammaire", "Vocabulaire", "Expression écrite", "Expression orale"],
  "Physique-Chimie": ["Mécanique", "Électricité", "Optique", "Chimie générale", "Chimie organique", "Méthode de résolution", "Unités et conversions"],
  "SVT": ["Biologie cellulaire", "Corps humain", "Génétique", "Géologie", "Écologie", "Schémas et légendes"],
  "Histoire-Géographie": ["Repères chronologiques", "Analyse de documents", "Croquis et cartes", "Rédaction d'une réponse organisée"],
  "Philosophie": ["Analyser un sujet", "Construire un plan", "Argumenter avec des exemples", "Explication de texte"],
  "Espagnol": ["Compréhension écrite", "Grammaire", "Vocabulaire", "Expression écrite", "Expression orale"],
  "Allemand": ["Compréhension écrite", "Grammaire", "Vocabulaire", "Expression écrite", "Expression orale"],
  "Informatique": ["Algorithmique", "Programmation", "Bureautique", "Réseaux et internet"],
};

export const MAITRISE = {
  1: { court: "Pas acquis", couleur: "bg-rouge" },
  2: { court: "En cours", couleur: "bg-surligneur" },
  3: { court: "Acquis", couleur: "bg-bic/60" },
  4: { court: "Maîtrisé", couleur: "bg-bic" },
} as const;
export type Niveau = 1 | 2 | 3 | 4;
export type Competence = { nom: string; niveau: Niveau };

export type StatutBesoin = "nouveau" | "propose" | "choisi" | "annule";
export const STATUTS_BESOIN: Record<StatutBesoin, string> = {
  nouveau: "L'équipe cherche pour vous",
  propose: "Répétiteurs proposés : à vous de choisir",
  choisi: "Répétiteur choisi",
  annule: "Annulé",
};

export type Besoin = {
  id: string;
  famille_id: string;
  eleve_prenom: string;
  niveau: string;
  matieres: string[];
  mode: Mode;
  commune: string | null;
  quartier: string | null;
  budget_seance: number | null;
  creneaux: string;
  objectif: string;
  telephone: string;
  statut: StatutBesoin;
  remplacement: boolean;
  raison_remplacement: string | null;
  repetiteur_choisi: string | null;
  demande_id: string | null;
  cree_le: string;
};

export type Verification = {
  id: string;
  identite: boolean;
  diplome: boolean;
  casier: boolean;
  references_ok: boolean;
  test_matiere: boolean;
};

export const POINTS_VERIFICATION: { cle: keyof Omit<Verification, "id">; libelle: string; detail: string }[] = [
  { cle: "identite", libelle: "Identité", detail: "Pièce d'identité contrôlée" },
  { cle: "diplome", libelle: "Diplôme", detail: "Diplôme authentifié" },
  { cle: "casier", libelle: "Casier judiciaire", detail: "Extrait de casier judiciaire vu" },
  { cle: "references_ok", libelle: "Références", detail: "Deux références appelées" },
  { cle: "test_matiere", libelle: "Test de matière", detail: "Test de niveau réussi" },
];

export type Suivi = {
  id: string;
  demande_id: string;
  date_cours: string;
  duree_min: number;
  matiere: string;
  present: boolean;
  competences: Competence[];
  points_forts: string;
  a_travailler: string;
  devoirs: string;
  cree_le: string;
};

export type Avis = { id: string; note: number; commentaire: string; matiere: string; nb_cours: number; cree_le: string };

/** Note moyenne arrondie à une décimale, ou null. */
export function moyenne(notes: number[]) {
  if (!notes.length) return null;
  return Math.round((notes.reduce((a, b) => a + b, 0) / notes.length) * 10) / 10;
}

/** Progression par compétence : liste chronologique des niveaux, du plus ancien au plus récent. */
export function progression(suivis: Suivi[]) {
  const parComp = new Map<string, { matiere: string; niveaux: { date: string; niveau: Niveau }[] }>();
  [...suivis]
    .sort((a, b) => a.date_cours.localeCompare(b.date_cours) || a.cree_le.localeCompare(b.cree_le))
    .forEach((s) =>
      s.competences.forEach((c) => {
        const cle = `${s.matiere} · ${c.nom}`;
        const e = parComp.get(cle) ?? { matiere: s.matiere, niveaux: [] };
        e.niveaux.push({ date: s.date_cours, niveau: c.niveau });
        parComp.set(cle, e);
      }),
    );
  return [...parComp.entries()].map(([cle, v]) => ({ nom: cle.split(" · ").slice(1).join(" · "), ...v }));
}

/** Score de correspondance entre un besoin et un répétiteur (pour aider l'admin à choisir). */
export function correspondance(
  b: Pick<Besoin, "matieres" | "niveau" | "mode" | "commune" | "budget_seance">,
  r: { matieres: string[]; niveaux: string[]; communes: string[]; a_domicile: boolean; en_ligne: boolean; tarif_heure: number | null },
  extra: { verif: number; note: number | null },
) {
  const raisons: string[] = [];
  let score = 0;
  const communes = b.matieres.filter((m) => r.matieres.includes(m));
  if (communes.length) {
    score += 40 * (communes.length / b.matieres.length);
    raisons.push(communes.join(", "));
  }
  if (r.niveaux.includes(b.niveau)) {
    score += 20;
    raisons.push(b.niveau);
  }
  const domicileOk = b.mode !== "domicile" || (r.a_domicile && !!b.commune && r.communes.includes(b.commune));
  const ligneOk = b.mode !== "en_ligne" || r.en_ligne;
  if (b.mode === "les_deux" ? r.en_ligne || (r.a_domicile && !!b.commune && r.communes.includes(b.commune)) : domicileOk && ligneOk) {
    score += 20;
    raisons.push(b.mode === "en_ligne" ? "en ligne" : b.commune && r.communes.includes(b.commune) ? `se déplace à ${b.commune}` : "mode compatible");
  }
  if (b.budget_seance && r.tarif_heure) {
    if (r.tarif_heure <= b.budget_seance) {
      score += 10;
      raisons.push("dans le budget");
    } else raisons.push("au-dessus du budget");
  }
  score += extra.verif * 1.6; // 5 points vérifiés = 8
  if (extra.note) score += extra.note * 0.4; // 5 étoiles = 2
  return { score: Math.round(score), raisons };
}
