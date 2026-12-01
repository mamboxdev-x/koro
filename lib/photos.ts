/*
  Photos de l'accueil. Dépose les fichiers dans public/photos/ puis remplis cette liste.
  Uniquement des photos que tu as le droit d'utiliser (prises par toi, avec l'accord des personnes).
  Tant que la liste est vide, l'accueil affiche l'aperçu de la classe et la section photos est masquée.
*/
export type Photo = { src: string; alt: string; legende?: string };

/** Grande photo de l'accueil (ex. : un répétiteur avec un élève). */
export const PHOTO_ACCUEIL: Photo | null = null;

/** Trois portraits pour la section « Ils font Kôrô ». */
export const PORTRAITS: Photo[] = [];
