"use client";

import { useEffect, useState } from "react";
import { dateSeance } from "@/lib/seances";

/**
 * Affiche une date à l'heure de l'appareil de la personne (Abidjan, Paris…).
 * Au premier affichage côté serveur : heure d'Abidjan, puis l'heure locale une fois la page chargée.
 */
export function HeureLocale({ iso }: { iso: string }) {
  const [texte, setTexte] = useState(() => dateSeance(iso));
  useEffect(() => {
    setTexte(
      new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)),
    );
  }, [iso]);
  return <time dateTime={iso}>{texte}</time>;
}
