import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Kôrô",
    short_name: "Kôrô",
    description: "Des répétiteurs vérifiés, à domicile ou en ligne, en Côte d'Ivoire.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fcfcf8",
    theme_color: "#1d3f9a",
    lang: "fr",
    categories: ["education"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Trouver un répétiteur", short_name: "Répétiteurs", url: "/repetiteurs", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Mon espace", short_name: "Mon espace", url: "/tableau-de-bord", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
