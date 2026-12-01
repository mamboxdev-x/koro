import { ImageResponse } from "next/og";

export const alt = "Kôrô, des répétiteurs vérifiés, à domicile ou en ligne, en Côte d’Ivoire";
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
        <div style={{ display: "flex", flexDirection: "column", paddingLeft: 170, paddingTop: 110, paddingRight: 80 }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: "#1d3f9a" }}>Kôrô</div>
          <div style={{ fontSize: 80, fontWeight: 800, color: "#1e2230", lineHeight: 1.05, marginTop: 28 }}>
            Un répétiteur sérieux, chez toi ou en ligne.
          </div>
          <div style={{ fontSize: 32, color: "#5e6472", marginTop: 34 }}>Profils vérifiés, à Abidjan et dans toute la Côte d’Ivoire</div>
        </div>
      </div>
    ),
    size,
  );
}
