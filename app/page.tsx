import Link from "next/link";
import { Cameleon, Frise, Tortue } from "@/components/Korhogo";

export const dynamic = "force-dynamic";

/** La date du jour, écrite comme en haut d'une page de cahier : « Mardi 1er décembre ». */
function dateDuJour() {
  const parties = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Abidjan" }).formatToParts(new Date());
  const v = (t: string) => parties.find((p) => p.type === t)?.value ?? "";
  const jour = v("day") === "1" ? "1er" : v("day");
  const semaine = v("weekday");
  return `${semaine.charAt(0).toUpperCase()}${semaine.slice(1)} ${jour} ${v("month")}`;
}

/** Un exercice de Terminale, résolu par l'élève et corrigé au rouge par le répétiteur. */
function Exercice() {
  return (
    <figure className="relative mx-auto w-full max-w-md md:mx-0">
      <div className="main text-[1.15rem] leading-8 text-bic sm:text-[1.35rem]">
        <p className="font-bold text-encre underline decoration-2 underline-offset-4">Exercice 3</p>
        <p className="text-encre">Résoudre dans ℝ : ln(x) + ln(x − 1) = ln 6</p>
        <p className="mt-8">ln(x(x − 1)) = ln 6</p>
        <p>x² − x − 6 = 0</p>
        <p>
          x = 3 ou{" "}
          <span className="relative inline-block px-1">
            x = −2
            {/* Le répétiteur entoure l'erreur */}
            <svg aria-hidden viewBox="0 0 110 44" preserveAspectRatio="none" className="pointer-events-none absolute -left-2 -top-2 h-[calc(100%+1rem)] w-[calc(100%+1rem)] overflow-visible">
              <path
                d="M8 24 C 6 8, 70 2, 100 14 C 112 22, 96 40, 52 40 C 20 40, 4 34, 12 18"
                fill="none"
                stroke="var(--color-rouge)"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="correction-trait"
                style={{ ["--long" as string]: 300, ["--delai" as string]: "0.5s" }}
              />
            </svg>
          </span>
        </p>
        <p className="relative mt-8 inline-block">
          S = {"{"}3 ; −2{"}"}
          <svg aria-hidden viewBox="0 0 120 20" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 h-4 w-full -translate-y-1/2 overflow-visible">
            <path
              d="M2 6 L118 14 M4 16 L116 4"
              stroke="var(--color-rouge)"
              strokeWidth="2.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="correction-trait"
              style={{ ["--long" as string]: 240, ["--delai" as string]: "1.6s" }}
            />
          </svg>
        </p>
        <p className="main correction-note -mt-1 ml-6 text-rouge" style={{ ["--delai" as string]: "1.9s" }}>
          S = {"{"}3{"}"}. Presque&nbsp;!
        </p>
      </div>

      {/* La remarque du répétiteur, dans la marge de droite */}
      <p
        className="main correction-note mt-6 ml-24 w-48 rotate-[-4deg] text-lg leading-6 text-rouge md:absolute md:right-2 md:top-[9.2rem] md:mt-0 md:ml-0 md:w-40"
        style={{ ["--delai" as string]: "1.1s" }}
      >
        Le domaine d&apos;abord&nbsp;! x&nbsp;&gt;&nbsp;1, donc −2 est exclu.
      </p>
      <figcaption className="sr-only">
        Exemple de correction : l&apos;élève oublie le domaine de définition, le répétiteur le lui fait remarquer.
      </figcaption>
    </figure>
  );
}

const ETAPES = [
  "Le répétiteur programme la séance. Kôrô lui donne un code de six lettres.",
  "Il envoie ce code à ses élèves, par SMS ou sur WhatsApp.",
  "À l'heure du cours, chacun entre dans la classe depuis son téléphone ou son ordinateur. On se voit, on s'entend, le répétiteur montre son écran, et ceux qui n'osent pas parler écrivent leur question.",
];

export default function Accueil() {
  return (
    <>
      <section className="cahier border-b-2 border-ligne">
        <div className="mx-auto grid max-w-6xl gap-16 py-10 pl-[calc(var(--marge,3.5rem)+1.25rem)] pr-5 md:grid-cols-[1.1fr_1fr] md:gap-10 md:py-16">
          <div>
            <p className="main text-xl leading-8 text-bic">{dateDuJour()}</p>
            <h1 className="mt-8 text-[2.6rem] leading-[1.05] md:text-6xl">Un répétiteur sérieux, chez toi ou en ligne.</h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-8">
              Kôrô met en relation les élèves et les répétiteurs de Côte d&apos;Ivoire. Quand le cours se fait en ligne,
              il se passe ici, pas sur un lien perdu dans un groupe WhatsApp, et il consomme peu de data.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/inscription?role=eleve" className="bouton text-lg">
                Créer mon compte élève
              </Link>
              <Link href="/inscription?role=repetiteur" className="font-bold text-bic underline decoration-2 underline-offset-4">
                Je donne des cours
              </Link>
            </div>
          </div>
          <div className="pb-6 md:pt-14">
            <Exercice />
          </div>
        </div>
      </section>

      <Frise />

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <h2 className="text-3xl md:text-4xl">Comment se passe un cours en ligne</h2>
          <ol className="space-y-7">
            {ETAPES.map((e, i) => (
              <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-2">
                <span className="main text-3xl leading-none text-rouge">{i + 1}.</span>
                <p className="text-lg leading-8">{e}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-jaune text-brun">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-[1fr_1.4fr] md:py-20">
          <div>
            <h2 className="text-3xl md:text-4xl">Un forfait de 1&nbsp;Go, ça part vite.</h2>
            <Tortue className="mt-6 h-16 w-auto" titre="Une tortue peinte, à la manière des toiles de Korhogo" />
          </div>
          <div className="space-y-4 text-lg leading-8">
            <p>
              Dans la classe, le mode économie de data est activé d&apos;office. Tu entends ton répétiteur et tu vois ce
              qu&apos;il montre à l&apos;écran, mais ton téléphone ne télécharge pas les caméras de toute la classe.
            </p>
            <p>Si tu es sur le wifi, tu le coupes en un geste et tu vois tout le monde.</p>
          </div>
        </div>
      </section>

      <section className="relative mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-2 md:py-20">
        <Cameleon className="absolute right-5 top-6 hidden h-14 w-auto opacity-90 md:block" />
        <div>
          <h2 className="text-2xl md:text-3xl">Vous êtes parent</h2>
          <p className="mt-3 text-lg leading-8 text-gris">
            Vous payez des cours, vous voulez savoir s&apos;ils servent. Bientôt, vous verrez sur Kôrô les séances de votre
            enfant et les notions qu&apos;il a travaillées. Vous pouvez déjà créer votre compte.
          </p>
          <Link href="/inscription?role=parent" className="mt-4 inline-block font-bold text-bic underline decoration-2 underline-offset-4">
            Créer un compte parent
          </Link>
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl">Vous donnez des cours</h2>
          <p className="mt-3 text-lg leading-8 text-gris">
            Vous avez des élèves à Cocody, à Yopougon ou à Bouaké&nbsp;? Faites cours en ligne sans vous déplacer, dans une
            vraie salle de classe et pas un appel vidéo bricolé. Programmer une séance prend une minute.
          </p>
          <Link href="/inscription?role=repetiteur" className="mt-4 inline-block font-bold text-bic underline decoration-2 underline-offset-4">
            Créer un compte répétiteur
          </Link>
        </div>
      </section>
    </>
  );
}
