"use client";

import { useEffect, useState } from "react";
import { dateSeance } from "@/lib/seances";

const FORMATS = {
  complet: { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" },
  heure: { hour: "2-digit", minute: "2-digit" },
  jourHeure: { weekday: "long", hour: "2-digit", minute: "2-digit" },
} as const;

/**
 * Affiche une date à l'heure de l'appareil de la personne (Abidjan, Paris…).
 * Au premier affichage côté serveur : heure d'Abidjan, puis l'heure locale une fois la page chargée.
 */
export function HeureLocale({ iso, format = "complet" }: { iso: string; format?: keyof typeof FORMATS }) {
  const abidjan = format === "complet" ? dateSeance(iso) : new Intl.DateTimeFormat("fr-FR", { ...FORMATS[format], timeZone: "UTC" }).format(new Date(iso));
  const [texte, setTexte] = useState(abidjan);
  useEffect(() => {
    setTexte(new Intl.DateTimeFormat("fr-FR", FORMATS[format]).format(new Date(iso)));
  }, [iso, format]);
  return <time dateTime={iso}>{texte}</time>;
}
