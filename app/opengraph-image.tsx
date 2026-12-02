import { ImageResponse } from "next/og";
import { MOT_SVG, SYMBOLE_SVG, svgDataUri } from "@/lib/logo-svg";

export const alt = "Kôrô : le répétiteur de votre enfant, vérifié, suivi, et remplacé si ça ne va pas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Image de partage (WhatsApp, Facebook, LinkedIn) : une page de cahier, comme l’accueil.
export default function Image() {
  const lignes = Array.from({ length: 20 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fcfcf8", position: "relative" }}>
        {lignes.map((i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 30 + i * 32, height: 2, background: "#cddbf0" }} />
        ))}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 120, width: 4, background: "#e0565b" }} />
        <div style={{ display: "flex", flexDirection: "column", paddingLeft: 170, paddingTop: 80, paddingRight: 80 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={svgDataUri(SYMBOLE_SVG)} width={58} height={72} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={svgDataUri(MOT_SVG)} width={113} height={52} alt="" />
          </div>
          <div style={{ fontSize: 66, fontWeight: 800, color: "#1e2230", lineHeight: 1.08, marginTop: 30 }}>
            Le répétiteur de votre enfant, vérifié, suivi, et remplacé si ça ne va pas.
          </div>
          <div style={{ fontSize: 30, color: "#5e6472", marginTop: 30 }}>À domicile ou en ligne, à Abidjan et dans toute la Côte d’Ivoire</div>
        </div>
      </div>
    ),
    size,
  );
}
