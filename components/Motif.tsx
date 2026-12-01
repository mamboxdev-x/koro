/*
  Motif inspiré des bordures des toiles de Korhogo (art sénoufo),
  réduit à des chevrons et des points en traits fins. Il signe Kôrô sans faire folklore.
*/

import { useId } from "react";

export function Motif({ className = "", couleur = "var(--color-laterite)", opacite = 1 }: { className?: string; couleur?: string; opacite?: number }) {
  const id = `motif-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden className={className} style={{ opacity: opacite }}>
      <defs>
        <pattern id={id} width="28" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 4 L7 11 L14 4 L21 11 L28 4" fill="none" stroke={couleur} strokeWidth="1.2" />
          <circle cx="7" cy="17.5" r="1.1" fill={couleur} />
          <circle cx="21" cy="17.5" r="1.1" fill={couleur} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Le signe de Kôrô : trois chevrons superposés, tirés du même motif. */
export function Signe({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <g fill="none" stroke="var(--color-laterite)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 6 L8 10 L12 6 L16 10 L21 6" />
        <path d="M3 12 L8 16 L12 12 L16 16 L21 12" />
      </g>
      <circle cx="8" cy="20.5" r="1.4" fill="var(--color-laterite)" />
      <circle cx="16" cy="20.5" r="1.4" fill="var(--color-laterite)" />
    </svg>
  );
}
