import Link from "next/link";

const PUBLICS = [
  {
    qui: "Pour l'élève",
    titre: "Ton cours, au même endroit que tes progrès",
    texte:
      "Tu rejoins la classe avec le code de ton répétiteur. Pas de lien Meet à chercher dans WhatsApp : tout se passe ici.",
  },
  {
    qui: "Pour le parent",
    titre: "Savoir si ça avance vraiment",
    texte: "Les séances suivies, les notions travaillées, les points faibles : vous voyez ce que paie votre argent.",
    bientot: true,
  },
  {
    qui: "Pour le répétiteur",
    titre: "Ta salle de classe, sans te déplacer",
    texte:
      "Tu programmes ta séance, tu donnes le code à tes élèves, tu fais cours en vidéo ou en partageant ton écran.",
  },
];

export default function Accueil() {
  return (
    <>
      <section className="bg-ardoise text-craie">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 pb-16 pt-12 md:grid-cols-[1.25fr_1fr] md:items-center md:pt-20">
          <div>
            <h1 className="text-5xl font-extrabold leading-[1.02] md:text-6xl">
              Le grand frère qui t&apos;aide à avoir la moyenne.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-brume">
              Kôrô réunit les répétiteurs et les élèves de Côte d&apos;Ivoire : cours à domicile ou en ligne, directement
              sur la plateforme, avec un mode qui économise ta data.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/inscription?role=eleve" className="bouton bouton-soleil">
                Je suis élève
              </Link>
              <Link href="/inscription?role=repetiteur" className="bouton border-2 border-craie/40 !bg-transparent hover:!bg-ardoise-2">
                Je suis répétiteur
              </Link>
            </div>
          </div>

          {/* Une séance telle qu'elle apparaît dans Kôrô */}
          <div aria-hidden className="rotate-1 rounded-2xl bg-craie p-5 text-encre shadow-[0_18px_0_-6px_#0b1f1a]">
            <p className="text-sm font-bold text-gris">Mercredi 17 h 00 · 1 h</p>
            <p className="mt-1 font-titre text-2xl font-bold">Fonctions logarithmes, exercices type BAC</p>
            <p className="mt-1 text-gris">Mathématiques · Terminale</p>
            <div className="mt-5 flex items-end justify-between gap-3 border-t-2 border-dashed border-brume pt-4">
              <div>
                <p className="text-xs font-bold text-gris">Code de la classe</p>
                <p className="font-titre text-3xl font-extrabold tracking-[0.2em]">K7QPXM</p>
              </div>
              <span className="rounded-lg bg-ardoise px-3 py-2 text-sm font-bold text-craie">Entrer en classe</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16">
        <div className="grid gap-8 md:grid-cols-3">
          {PUBLICS.map((p) => (
            <article key={p.qui} className="border-t-4 border-ardoise pt-4">
              <p className="text-sm font-bold text-gris">
                {p.qui}
                {p.bientot && <span className="ml-2 rounded bg-soleil/30 px-1.5 py-0.5 text-xs text-encre">bientôt</span>}
              </p>
              <h2 className="mt-1 text-2xl font-bold">{p.titre}</h2>
              <p className="mt-2 text-gris">{p.texte}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-brume/60">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 py-14 md:grid-cols-2 md:items-center">
          <h2 className="text-3xl font-bold md:text-4xl">Un cours en ligne qui ne vide pas ton forfait.</h2>
          <p className="text-lg text-gris">
            En mode économie de data, tu entends ton répétiteur et tu vois son tableau ou son écran, sans charger les
            caméras de toute la classe. Tu le désactives quand ta connexion le permet.
          </p>
        </div>
      </section>
    </>
  );
}
