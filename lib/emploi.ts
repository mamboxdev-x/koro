// Emploi du temps : créneaux hebdomadaires stockés à l'heure d'Abidjan (GMT, pas de changement d'heure).

export const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"] as const;

export type Creneau = {
  id: string;
  demande_id: string;
  jour: number; // 1 = lundi
  heure: string; // "15:00:00"
  duree_min: number;
  mode: "domicile" | "en_ligne";
  debut_le: string;
};

export type Annulation = { creneau_id: string; date_cours: string; raison: string; par: string };

export type Occurrence = {
  creneau: Creneau;
  date: string; // AAAA-MM-JJ (Abidjan)
  debutIso: string;
  finIso: string;
  annulation: Annulation | null;
};

const JOUR_MS = 86_400_000;

/** Date du jour à Abidjan, au format AAAA-MM-JJ. */
export const aujourdhuiAbidjan = () => new Date().toISOString().slice(0, 10);

/** Lundi de la semaine qui contient la date donnée (AAAA-MM-JJ). */
export function lundiDe(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  const decalage = (d.getUTCDay() + 6) % 7; // lundi = 0
  return new Date(d.getTime() - decalage * JOUR_MS).toISOString().slice(0, 10);
}

export const ajouterJours = (date: string, n: number) => new Date(new Date(`${date}T00:00:00Z`).getTime() + n * JOUR_MS).toISOString().slice(0, 10);

export const duree = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${String(min % 60).padStart(2, "0")}` : ""}`);

/** Toutes les occurrences entre deux dates incluses (AAAA-MM-JJ), triées par heure de début. */
export function occurrences(creneaux: Creneau[], annulations: Annulation[], du: string, au: string): Occurrence[] {
  const res: Occurrence[] = [];
  for (let date = du; date <= au; date = ajouterJours(date, 1)) {
    const jour = ((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
    for (const c of creneaux) {
      if (c.jour !== jour || date < c.debut_le) continue;
      const debut = new Date(`${date}T${c.heure.slice(0, 5)}:00Z`);
      res.push({
        creneau: c,
        date,
        debutIso: debut.toISOString(),
        finIso: new Date(debut.getTime() + c.duree_min * 60_000).toISOString(),
        annulation: annulations.find((a) => a.creneau_id === c.id && a.date_cours === date) ?? null,
      });
    }
  }
  return res.sort((a, b) => a.debutIso.localeCompare(b.debutIso));
}

/** Convertit un jour et une heure saisis à l'heure de l'appareil en jour et heure d'Abidjan. */
export function versAbidjan(jour: number, heure: string, decalageMin: number) {
  const [h, m] = heure.split(":").map(Number);
  let minutes = (jour - 1) * 1440 + h * 60 + m + decalageMin;
  minutes = ((minutes % 10080) + 10080) % 10080;
  const j = Math.floor(minutes / 1440) + 1;
  const reste = minutes % 1440;
  return { jour: j, heure: `${String(Math.floor(reste / 60)).padStart(2, "0")}:${String(reste % 60).padStart(2, "0")}` };
}
