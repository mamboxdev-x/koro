import Link from "next/link";
import MenuMobile from "@/components/MenuMobile";
import { deconnecter } from "@/lib/actions";
import { session } from "@/lib/session";

const LIENS = [
  { href: "/repetiteurs", label: "Trouver un répétiteur" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
  { href: "/a-propos", label: "À propos" },
];

// Barre du haut : logo, navigation et compte. Sur téléphone, tout passe dans le menu ☰.
export default async function Entete() {
  const s = await session();
  const compte = s
    ? [
        ...(s.profil.role === "admin" ? [{ href: "/admin", label: "Administration" }] : []),
        { href: "/tableau-de-bord", label: "Mon espace" },
        ...(s.profil.role === "repetiteur" ? [{ href: "/profil", label: "Mon profil de répétiteur" }] : []),
      ]
    : [
        { href: "/inscription", label: "Créer un compte" },
        { href: "/connexion", label: "Se connecter" },
      ];

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ligne bg-papier">
      <nav aria-label="Navigation principale" className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="text-2xl font-extrabold tracking-tight text-bic" aria-label="Kôrô, accueil">
          Kôrô
        </Link>
        <div className="hidden items-center gap-6 text-sm md:flex">
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href} className="font-bold text-encre underline-offset-4 hover:text-bic hover:underline">
              {l.label}
            </Link>
          ))}
          {s ? (
            <>
              {s.profil.role === "admin" && (
                <Link href="/admin" className="font-bold text-bic underline-offset-4 hover:underline">
                  Administration
                </Link>
              )}
              <Link href="/tableau-de-bord" className="bouton !px-3.5 !py-1.5 text-sm">
                Mon espace
              </Link>
              <form action={deconnecter}>
                <button className="text-gris underline-offset-4 hover:underline">Se déconnecter</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/connexion" className="font-bold text-bic underline-offset-4 hover:underline">
                Se connecter
              </Link>
              <Link href="/inscription" className="bouton !px-3.5 !py-1.5 text-sm">
                Créer un compte
              </Link>
            </>
          )}
        </div>
        <MenuMobile liens={LIENS} compte={compte} connecte={Boolean(s)} />
      </nav>
    </header>
  );
}
