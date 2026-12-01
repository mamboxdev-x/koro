"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deconnecter } from "@/lib/actions";

type Lien = { href: string; label: string };

// Menu ☰ du téléphone : navigation et compte. Se ferme au changement de page et à Échap.
export default function MenuMobile({ liens, compte, connecte }: { liens: Lien[]; compte: Lien[]; connecte: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const chemin = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => setOuvert(false), [chemin]);
  useEffect(() => {
    if (!ouvert) return;
    const touche = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    const clic = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOuvert(false);
    document.addEventListener("keydown", touche);
    document.addEventListener("mousedown", clic);
    return () => {
      document.removeEventListener("keydown", touche);
      document.removeEventListener("mousedown", clic);
    };
  }, [ouvert]);

  return (
    <div ref={ref} className="md:hidden">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
        className="grid size-10 place-items-center rounded-lg text-bic hover:bg-bic/10"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-6 fill-none stroke-current" strokeWidth={2} strokeLinecap="round">
          {ouvert ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {ouvert && (
        <nav aria-label="Menu" className="absolute inset-x-0 top-full border-b-2 border-ligne bg-papier px-5 pb-6 pt-2 shadow-[0_16px_30px_-20px_rgba(29,63,154,0.4)]">
          <ul className="divide-y divide-ligne">
            {liens.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={chemin === l.href ? "page" : undefined} className="block py-3 text-lg font-bold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-4 space-y-2">
            {compte.map((l, i) => (
              <li key={l.href}>
                <Link href={l.href} className={i === 0 ? "bouton w-full" : "bouton bouton-clair w-full"}>
                  {l.label}
                </Link>
              </li>
            ))}
            {connecte && (
              <li>
                <form action={deconnecter}>
                  <button className="w-full py-2 text-sm text-gris underline">Se déconnecter</button>
                </form>
              </li>
            )}
          </ul>
        </nav>
      )}
    </div>
  );
}
