import Link from "next/link";

// Mise en page commune des pages légales : colonne de lecture étroite, liens vers les autres pages.
export const MAJ = "2 décembre 2026";
export const EDITEUR = "ADJA Mambo David Eléazar";
export const CONTACT = "contact@problemeci.wiki";

const PAGES = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/cgu", label: "Conditions d’utilisation" },
];

export default function PageLegale({ titre, chemin, intro, children }: { titre: string; chemin: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl px-5 pb-12 pt-10">
      <nav aria-label="Pages légales" className="mb-8 flex flex-wrap gap-2">
        {PAGES.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            aria-current={p.href === chemin ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 text-sm font-bold ${p.href === chemin ? "bg-bic text-white" : "bg-bic/10 text-bic hover:bg-bic/15"}`}
          >
            {p.label}
          </Link>
        ))}
      </nav>
      <h1 className="text-4xl">{titre}</h1>
      <p className="mt-2 text-sm text-gris">Dernière mise à jour : {MAJ}</p>
      {intro && <div className="mt-6 text-lg leading-relaxed text-gris">{intro}</div>}
      <div className="legal mt-8 leading-relaxed text-gris">{children}</div>
    </article>
  );
}
