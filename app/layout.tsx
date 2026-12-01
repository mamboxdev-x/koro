import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "./globals.css";
import { session } from "@/lib/session";
import { deconnecter } from "@/lib/actions";

export const metadata: Metadata = {
  title: { default: "Kôrô — le répétiteur qu'il te faut", template: "%s · Kôrô" },
  description:
    "Trouve un répétiteur vérifié, suis tes cours en ligne sans quitter la plateforme, et vois tes progrès matière par matière.",
};

export const viewport: Viewport = { themeColor: "#14302a" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await session();
  return (
    <html lang="fr">
      <body className="min-h-dvh flex flex-col">
        <header className="bg-ardoise text-craie">
          <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="font-titre text-2xl font-extrabold tracking-tight">
              Kôrô<span className="text-soleil">.</span>
            </Link>
            {s ? (
              <div className="flex items-center gap-3 text-sm">
                <Link href="/tableau-de-bord" className="underline-offset-4 hover:underline">
                  Mon espace
                </Link>
                <form action={deconnecter}>
                  <button className="rounded-md border border-craie/30 px-3 py-1.5 hover:bg-ardoise-2">Se déconnecter</button>
                </form>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <Link href="/connexion" className="px-3 py-1.5 hover:underline underline-offset-4">
                  Se connecter
                </Link>
                <Link href="/inscription" className="bouton bouton-soleil !py-1.5 text-sm">
                  Créer un compte
                </Link>
              </div>
            )}
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-brume py-6 text-center text-sm text-gris">
          Kôrô — fait à Abidjan.
        </footer>
      </body>
    </html>
  );
}
