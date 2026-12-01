import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT, EDITEUR } from "@/components/PageLegale";

export const metadata: Metadata = {
  title: "À propos",
  description: "Pourquoi Kôrô existe : des répétiteurs sérieux, vérifiés, accessibles à toutes les familles de Côte d’Ivoire.",
  alternates: { canonical: "/a-propos" },
};

export default function APropos() {
  return (
    <article className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-5xl">À propos</h1>
      <div className="mt-8 space-y-5 text-lg leading-8">
        <p>
          En Côte d’Ivoire, trouver un bon répétiteur passe presque toujours par le bouche-à-oreille. Un voisin connaît un
          étudiant, une collègue a un neveu en Master… On ne sait pas vraiment ce qu’il vaut, ni s’il viendra
          régulièrement.
        </p>
        <p>
          De l’autre côté, des étudiants brillants et des enseignants cherchent des élèves et n’ont aucun moyen sérieux de
          se faire connaître.
        </p>
        <p>
          <strong>Kôrô</strong> veut dire « grand frère » en dioula : celui qui t’aide à avancer. Le site réunit les
          deux : les familles trouvent un répétiteur dont le profil a été vérifié, et les répétiteurs trouvent des élèves
          près de chez eux.
        </p>
        <p>
          Le cours à domicile reste au centre. Mais quand la distance, les embouteillages ou l’heure tardive compliquent
          tout, la famille et le répétiteur peuvent faire cours en ligne, dans une classe intégrée au site, pensée pour
          consommer peu de data.
        </p>
        <h2 className="pt-4 text-2xl">Qui est derrière Kôrô</h2>
        <p>
          Kôrô est fait à Abidjan par {EDITEUR}, étudiant en sciences du numérique à l’ESATIC, qui a aussi créé{" "}
          <a href="https://www.problemeci.wiki" className="font-bold text-bic underline">Problème CI</a>.
        </p>
        <p>
          Une idée, une remarque, un partenariat ? Écris à <a href={`mailto:${CONTACT}`} className="font-bold text-bic underline">{CONTACT}</a>.
        </p>
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/repetiteurs" className="bouton">Trouver un répétiteur</Link>
        <Link href="/inscription?role=repetiteur" className="bouton bouton-clair">Devenir répétiteur</Link>
      </div>
    </article>
  );
}
