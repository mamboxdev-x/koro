import Link from "next/link";

const LIENS = [
  { href: "/a-propos", label: "À propos" },
  { href: "/comment-ca-marche", label: "Comment ça marche" },
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/cgu", label: "Conditions d’utilisation" },
];

export default function PiedDePage() {
  return (
    <footer className="border-t-2 border-ligne">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-5 py-8 text-sm text-gris">
        <div>
          <p className="text-xl font-extrabold text-bic">Kôrô</p>
          <p className="mt-1">Fait à Abidjan, pour les élèves, les parents et les répétiteurs de Côte d&apos;Ivoire.</p>
        </div>
        <nav aria-label="Liens utiles" className="flex flex-wrap gap-x-4 gap-y-2">
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-encre hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
