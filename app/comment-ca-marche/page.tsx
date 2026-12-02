import type { Metadata } from "next";
import Link from "next/link";
import Faq, { type Question } from "@/components/Faq";

export const metadata: Metadata = {
  title: "Comment ça marche",
  description:
    "Décrivez le besoin de votre enfant, choisissez parmi 3 répétiteurs vérifiés en 5 points, suivez ses progrès après chaque cours : tout le fonctionnement de Kôrô.",
  alternates: { canonical: "/comment-ca-marche" },
};

const FAMILLES = [
  { t: "Décrivez le besoin", d: "Classe, matières, commune, horaires, objectif. Ou cherchez vous-même parmi les profils vérifiés." },
  { t: "Recevez 3 propositions", d: "Sous 48 heures, l’équipe Kôrô vous propose jusqu’à 3 répétiteurs vérifiés, choisis pour votre enfant, avec un mot sur chacun." },
  { t: "Choisissez", d: "Le répétiteur confirme, vous recevez son numéro et fixez le premier cours : à la maison ou en ligne sur Kôrô." },
  { t: "Suivez les progrès", d: "Après chaque cours, une fiche : compétences travaillées, ce qui est acquis, ce qui reste à faire. Le premier cours ne va pas ? On remplace sous 72 heures." },
];

const REPETITEURS = [
  { t: "Crée ton compte répétiteur", d: "Gratuit, sans frais d’activation. Choisis « Répétiteur » à l’inscription." },
  { t: "Complète ton profil", d: "Présentation, études, matières, niveaux, communes, tarif. Rends-le visible." },
  { t: "Vérification en 5 points", d: "Identité, diplôme, extrait de casier judiciaire (à demander sur e-justice.ci), deux références, test de matière. Chaque point vérifié s’affiche sur ton profil." },
  { t: "Donne tes cours, remplis les fiches", d: "L’équipe te propose aux familles qui te correspondent. Après chaque cours, une fiche de suivi : c’est elle qui construit tes avis et ta réputation." },
];

const QUESTIONS: Question[] = [
  { q: "Kôrô est-il payant ?", r: "Créer un compte, décrire votre besoin et recevoir des propositions sont gratuits, pour les familles comme pour les répétiteurs. Pour le moment, le prix des cours se règle directement avec le répétiteur." },
  { q: "Comment les répétiteurs sont-ils vérifiés ?", r: "En 5 points : pièce d’identité, diplôme authentifié, extrait de casier judiciaire, deux références appelées, test de matière. Un répétiteur n’apparaît qu’après les trois premiers. Sur chaque profil, vous voyez exactement les points contrôlés. Rencontrez quand même le répétiteur avant de vous engager." },
  { q: "Que contient la fiche de suivi ?", r: "Après chaque cours, le répétiteur indique les compétences travaillées et le niveau atteint (pas acquis, en cours, acquis, maîtrisé), les points forts, ce qui reste à travailler et les devoirs. Vous voyez l’évolution d’un cours à l’autre." },
  { q: "Et si le répétiteur ne convient pas ?", r: "Depuis la page de suivi, demandez un remplacement en expliquant pourquoi. L’équipe Kôrô vous propose un autre répétiteur sous 72 heures." },
  { q: "Les avis sont-ils fiables ?", r: "Seule une famille qui a eu au moins un cours avec fiche de suivi peut noter un répétiteur. Personne ne peut écrire d’avis sans avoir réellement pris de cours." },
  { q: "Cours à domicile ou en ligne : comment choisir ?", r: "À domicile, le répétiteur vient à la maison, comme un maître de maison. En ligne, vous vous retrouvez dans la classe Kôrô depuis un téléphone ou un ordinateur : pratique si vous habitez loin, ou pour des séances le soir. Beaucoup de familles alternent les deux." },
  { q: "La classe en ligne consomme-t-elle beaucoup de data ?", r: "Le mode « économie de data » est activé d’office : tu entends le répétiteur et tu vois son écran partagé, sans télécharger les caméras de toute la classe. Sur le wifi, tu peux le couper pour voir tout le monde." },
  { q: "Mon numéro de téléphone est-il public ?", r: "Non. Le numéro d’une famille n’est vu que par le répétiteur qu’elle contacte. Celui du répétiteur n’est montré qu’aux familles dont il a accepté la demande." },
  { q: "Mon enfant a moins de 18 ans, peut-il s’inscrire ?", r: "Oui, avec votre accord. Vous pouvez aussi créer un compte parent et faire les demandes vous-même. Pour les cours à domicile, nous recommandons qu’un adulte soit présent, au moins lors des premières séances." },
  { q: "Les cours en ligne sont-ils enregistrés ?", r: "Non. Le son, la vidéo et les messages passent en direct et ne sont pas enregistrés par Kôrô." },
  { q: "Comment signaler un problème avec un répétiteur ?", r: "Écrivez à l’équipe Kôrô (adresse dans les mentions légales). Un profil qui ne respecte pas les règles peut être retiré immédiatement." },
];

function Etapes({ titre, etapes, lien }: { titre: string; etapes: { t: string; d: string }[]; lien: { href: string; label: string } }) {
  return (
    <section>
      <h2 className="text-3xl">{titre}</h2>
      <ol className="mt-6 space-y-6">
        {etapes.map((e, i) => (
          <li key={e.t} className="grid grid-cols-[2.5rem_1fr] gap-2">
            <span className="main text-3xl leading-none text-rouge">{i + 1}.</span>
            <div>
              <h3 className="text-xl">{e.t}</h3>
              <p className="mt-1 text-lg leading-8 text-gris">{e.d}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={lien.href} className="bouton mt-6">{lien.label}</Link>
    </section>
  );
}

export default function CommentCaMarche() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-5xl">Comment ça marche</h1>
      <p className="mt-3 max-w-2xl text-lg text-gris">
        Kôrô est d’abord fait pour les cours à domicile. Le cours en ligne est une option, quand la famille et le
        répétiteur la choisissent.
      </p>
      <div className="mt-12 grid gap-14 md:grid-cols-2">
        <Etapes titre="Pour les familles" etapes={FAMILLES} lien={{ href: "/besoin", label: "Décrire mon besoin" }} />
        <Etapes titre="Pour les répétiteurs" etapes={REPETITEURS} lien={{ href: "/inscription?role=repetiteur", label: "Devenir répétiteur" }} />
      </div>
      <div className="mt-16 max-w-3xl">
        <Faq titre="Questions fréquentes" questions={QUESTIONS} />
      </div>
    </div>
  );
}
