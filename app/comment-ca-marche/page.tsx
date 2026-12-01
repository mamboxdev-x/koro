import type { Metadata } from "next";
import Link from "next/link";
import Faq, { type Question } from "@/components/Faq";

export const metadata: Metadata = {
  title: "Comment ça marche",
  description:
    "Trouver un répétiteur vérifié, lui envoyer une demande, choisir le cours à domicile ou en ligne : tout le fonctionnement de Kôrô.",
  alternates: { canonical: "/comment-ca-marche" },
};

const FAMILLES = [
  { t: "Cherche", d: "Choisis la matière, le niveau et ta commune. Chaque répétiteur affiché a été vérifié par l’équipe Kôrô." },
  { t: "Lis les profils", d: "Études, expérience, communes où il se déplace, tarif indicatif, présentation : tout est visible avant de contacter." },
  { t: "Envoie une demande", d: "Explique ton besoin : classe, difficultés, nombre de séances. Le répétiteur accepte ou refuse." },
  { t: "Mettez-vous d’accord", d: "S’il accepte, vous recevez chacun le numéro de l’autre. Vous choisissez : il vient à la maison, ou vous faites cours en ligne sur Kôrô." },
];

const REPETITEURS = [
  { t: "Crée ton compte répétiteur", d: "Gratuit. Choisis « Répétiteur » à l’inscription." },
  { t: "Complète ton profil", d: "Présentation, études, matières, niveaux, communes, tarif. Rends-le visible." },
  { t: "Vérification", d: "L’équipe Kôrô relit ton profil. Une fois vérifié, les familles te trouvent dans la recherche." },
  { t: "Réponds aux demandes", d: "Accepte celles qui te conviennent. Pour les cours en ligne, programme une séance et envoie le code à tes élèves." },
];

const QUESTIONS: Question[] = [
  { q: "Kôrô est-il payant ?", r: "Non. Créer un compte, chercher un répétiteur et envoyer une demande sont gratuits. Le prix des cours se décide entre la famille et le répétiteur, et se règle directement entre eux pour le moment." },
  { q: "Comment les répétiteurs sont-ils vérifiés ?", r: "L’équipe Kôrô relit chaque profil (études, expérience, présentation) avant qu’il apparaisse dans la recherche. Un profil vérifié porte la mention « Profil vérifié par Kôrô ». Cette vérification ne remplace pas votre jugement : rencontrez le répétiteur avant de vous engager." },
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
        <Etapes titre="Pour les familles" etapes={FAMILLES} lien={{ href: "/repetiteurs", label: "Trouver un répétiteur" }} />
        <Etapes titre="Pour les répétiteurs" etapes={REPETITEURS} lien={{ href: "/inscription?role=repetiteur", label: "Devenir répétiteur" }} />
      </div>
      <div className="mt-16 max-w-3xl">
        <Faq titre="Questions fréquentes" questions={QUESTIONS} />
      </div>
    </div>
  );
}
