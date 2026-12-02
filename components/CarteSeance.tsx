import Link from "next/link";
import { HeureLocale } from "@/components/HeureLocale";
import { fenetreClasse, type Seance } from "@/lib/seances";

export function CarteSeance({ s }: { s: Seance }) {
  const f = fenetreClasse(s);
  const annulee = s.statut === "annulee";
  return (
    <Link
      href={`/seance/${s.id}`}
      className={`block rounded-xl border-2 bg-white p-4 hover:border-bic ${annulee || f.etat === "terminee" ? "border-ligne opacity-70" : "border-ligne"}`}
    >
      <p className="text-sm font-bold text-gris first-letter:uppercase">
        <HeureLocale iso={s.debut} />, {s.duree_min} min
      </p>
      <p className="mt-0.5 text-lg font-bold">{s.titre}</p>
      <p className="text-sm text-gris">
        {s.matiere}
        {s.niveau ? `, ${s.niveau}` : ""}
      </p>
      {annulee ? (
        <p className="mt-2 text-sm font-bold text-rouge">Annulée</p>
      ) : f.etat === "ouverte" ? (
        <p className="mt-2 inline-block rounded bg-surligneur px-2 py-0.5 text-sm font-bold">La classe est ouverte</p>
      ) : null}
    </Link>
  );
}
