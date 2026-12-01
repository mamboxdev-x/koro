import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import "./globals.css";
import { session } from "@/lib/session";
import { deconnecter } from "@/lib/actions";

export const metadata: Metadata = {
  title: { default: "Kôrô, des répétiteurs en Côte d'Ivoire", template: "%s | Kôrô" },
  description:
    "Trouve un répétiteur vérifié, suis tes cours en ligne sans quitter la plateforme, et vois tes progrès matière par matière.",
};

export const viewport: Viewport = { themeColor: "#fcfcf8" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await session();
  return (
    <html lang="fr">
      <body className="min-h-dvh flex flex-col">
        <header className="border-b-2 border-ligne bg-papier">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
            <Link href="/" className="text-2xl font-extrabold tracking-tight text-bic">
              Kôrô
            </Link>
            {s ? (
              <div className="flex items-center gap-4 text-sm">
                <Link href="/repetiteurs" className="hidden font-bold text-bic underline-offset-4 hover:underline sm:inline">
                  Répétiteurs
                </Link>
                <Link href="/tableau-de-bord" className="font-bold text-bic underline-offset-4 hover:underline">
                  Mon espace
                </Link>
                <form action={deconnecter}>
                  <button className="text-gris underline-offset-4 hover:underline">Se déconnecter</button>
                </form>
              </div>
            ) : (
              <div className="flex items-center gap-4 text-sm">
                <Link href="/repetiteurs" className="hidden font-bold text-bic underline-offset-4 hover:underline sm:inline">
                  Trouver un répétiteur
                </Link>
                <Link href="/connexion" className="font-bold text-bic underline-offset-4 hover:underline">
                  Se connecter
                </Link>
                <Link href="/inscription" className="bouton !px-3 !py-1.5 text-sm">
                  Créer un compte
                </Link>
              </div>
            )}
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t-2 border-ligne">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-6 text-sm text-gris">
            <p>Kôrô, Abidjan</p>
            <p>Pour les élèves, les parents et les répétiteurs de Côte d&apos;Ivoire.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
