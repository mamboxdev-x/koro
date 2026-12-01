import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "./globals.css";
import { session } from "@/lib/session";
import { deconnecter } from "@/lib/actions";
import { Motif, Signe } from "@/components/Motif";

export const metadata: Metadata = {
  title: { default: "Kôrô, des répétiteurs en Côte d'Ivoire", template: "%s | Kôrô" },
  description:
    "Trouve un répétiteur vérifié, suis tes cours en ligne sans quitter la plateforme, et vois tes progrès matière par matière.",
};

export const viewport: Viewport = { themeColor: "#f6f6f3" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await session();
  return (
    <html lang="fr">
      <body className="min-h-dvh flex flex-col">
        <header className="border-b border-ligne bg-papier">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
            <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-nuit">
              <Signe className="h-6 w-6" />
              Kôrô
            </Link>
            {s ? (
              <div className="flex items-center gap-5 text-sm">
                <Link href="/tableau-de-bord" className="font-bold text-nuit hover:underline underline-offset-4">
                  Mon espace
                </Link>
                <form action={deconnecter}>
                  <button className="text-gris hover:underline underline-offset-4">Se déconnecter</button>
                </form>
              </div>
            ) : (
              <div className="flex items-center gap-5 text-sm">
                <Link href="/connexion" className="font-bold text-nuit hover:underline underline-offset-4">
                  Se connecter
                </Link>
                <Link href="/inscription" className="bouton !px-3.5 !py-2 text-sm">
                  Créer un compte
                </Link>
              </div>
            )}
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="bg-nuit text-white/80">
          <Motif className="block h-6 w-full" couleur="#ffffff" opacite={0.18} />
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm">
            <p className="font-bold text-white">Kôrô, Abidjan</p>
            <p>Des répétiteurs pour les élèves de Côte d&apos;Ivoire.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
