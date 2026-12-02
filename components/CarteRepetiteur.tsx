import Link from "next/link";
import { fcfa, modesTexte, type FicheRepetiteur } from "@/lib/repetiteurs";

export function CarteRepetiteur({ r, verifs = 0, note = null, nbAvis = 0 }: { r: FicheRepetiteur; verifs?: number; note?: number | null; nbAvis?: number }) {
  const nom = r.profils?.nom ?? "Répétiteur";
  return (
    <Link href={`/repetiteurs/${r.id}`} className="group block rounded-xl border-2 border-ligne bg-white p-5 hover:border-bic">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-bic/10 text-lg font-extrabold text-bic">
            {nom
              .split(" ")
              .slice(0, 2)
              .map((m) => m[0])
              .join("")
              .toUpperCase()}
          </span>
          <div>
            <p className="text-lg font-extrabold group-hover:text-bic">{nom}</p>
            <p className="text-sm text-gris">{r.etudes}</p>
          </div>
        </div>
        {r.tarif_heure && <p className="shrink-0 text-right text-sm"><span className="font-bold">{fcfa(r.tarif_heure)}</span><br /><span className="text-gris">par heure</span></p>}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-3 text-sm">
        {verifs > 0 && <span className="font-bold text-bic">✓ {verifs} vérification{verifs > 1 ? "s" : ""} sur 5</span>}
        {note && <span><span className="text-bic">★</span> {note} ({nbAvis} avis)</span>}
      </p>
      <p className="mt-3 font-bold">{r.matieres.join(", ")}</p>
      <p className="text-sm text-gris">{r.niveaux.join(", ")}</p>
      <p className="mt-3 text-sm">
        {modesTexte(r)}
        {r.a_domicile && r.communes.length > 0 && <span className="text-gris"> à {r.communes.slice(0, 4).join(", ")}{r.communes.length > 4 ? "…" : ""}</span>}
      </p>
    </Link>
  );
}
