import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import "./globals.css";
import Entete from "@/components/Entete";
import Installer from "@/components/Installer";
import PiedDePage from "@/components/PiedDePage";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Kôrô · Des répétiteurs vérifiés, à domicile ou en ligne, en Côte d’Ivoire", template: "%s · Kôrô" },
  description:
    "Trouve un répétiteur sérieux près de chez toi : études vérifiées, matières, communes, tarif. Il vient à la maison, ou vous faites cours en ligne sur Kôrô, avec un mode qui économise la data.",
  applicationName: "Kôrô",
  keywords: ["répétiteur", "cours à domicile", "Abidjan", "Côte d'Ivoire", "soutien scolaire", "BEPC", "BAC", "cours en ligne"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "fr_CI", siteName: "Kôrô", url: SITE_URL },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#fcfcf8", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        <Entete />
        <main className="flex-1">{children}</main>
        <PiedDePage />
        <Installer />
        {/* Mesure d’audience Vercel : anonyme, sans cookies */}
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
