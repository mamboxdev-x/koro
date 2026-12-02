import Link from "next/link";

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
  "Vous décrivez le besoin de votre enfant : classe, matières, commune, horaires. Deux minutes, depuis votre téléphone.",
  "L'équipe Kôrô vous propose jusqu'à 3 répétiteurs vérifiés, choisis pour lui, sous 48 heures. Vous choisissez.",
  "Il vient à la maison, ou vous faites cours en ligne dans la classe Kôrô, avec un mode qui économise la data.",
  "Après chaque cours, vous recevez une fiche : ce qui a été travaillé, ce qui est acquis, ce qui reste à faire.",
];

const GARANTIES = [
  ["Vérifié en 5 points", "Identité, diplôme, casier judiciaire, deux références appelées, test de matière. Vous voyez exactement ce qui a été contrôlé."],
  ["Des progrès visibles", "Une fiche après chaque cours, compétence par compétence. Vous savez si ça marche, pas seulement que vous avez payé."],
  ["Des avis vrais", "Seules les familles qui ont eu de vrais cours peuvent noter un répétiteur."],
  ["Remplacé si ça ne va pas", "Le premier cours ne convient pas ? On vous propose un autre répétiteur sous 72 heures."],
];

export default function Accueil() {
  return (
    <>
      <section className="cahier border-b-2 border-ligne">
        <div className="mx-auto grid max-w-6xl gap-16 py-10 pl-[calc(var(--marge,3.5rem)+1.25rem)] pr-5 md:grid-cols-[1.1fr_1fr] md:gap-10 md:py-16">
          <div>
            <p className="main text-xl leading-8 text-bic">{dateDuJour()}</p>
            <h1 className="mt-8 text-[2.6rem] leading-[1.05] md:text-6xl">Le répétiteur de votre enfant, vérifié, suivi, et remplacé si ça ne va pas.</h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-8">
              Dites-nous ce dont votre enfant a besoin. Kôrô vous propose des répétiteurs vérifiés près de chez vous, à la maison ou
              en ligne, et vous montre ses progrès après chaque cours.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/besoin" className="bouton text-lg">
                Décrire mon besoin
              </Link>
              <Link href="/repetiteurs" className="font-bold text-bic underline decoration-2 underline-offset-4">
                Chercher moi-même
              </Link>
            </div>
          </div>
          <div className="pb-6 md:pt-14">
            <Exercice />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <h2 className="text-3xl md:text-4xl">Comment ça marche</h2>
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

      <section className="border-y-2 border-ligne bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <h2 className="text-3xl md:text-4xl">Ce que Kôrô vous garantit</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {GARANTIES.map(([t, d]) => (
              <div key={t}>
                <p className="main text-2xl text-rouge">✓</p>
                <h3 className="mt-1 text-xl font-extrabold">{t}</h3>
                <p className="mt-2 leading-7 text-gris">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-bic text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-[1fr_1.4fr] md:py-20">
          <h2 className="text-3xl md:text-4xl">Un forfait de 1&nbsp;Go, ça part vite.</h2>
          <div className="space-y-4 text-lg leading-8 text-white/90">
            <p>
              Dans la classe, le mode économie de data est activé d&apos;office. Tu entends ton répétiteur et tu vois ce
              qu&apos;il montre à l&apos;écran, mais ton téléphone ne télécharge pas les caméras de toute la classe.
            </p>
            <p>Si tu es sur le wifi, tu le coupes en un geste et tu vois tout le monde.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-2 md:py-20">
        <div>
          <h2 className="text-2xl md:text-3xl">Vous êtes parent</h2>
          <p className="mt-3 text-lg leading-8 text-gris">
            Vous cherchez quelqu&apos;un de sérieux, qui entre chez vous en toute confiance. Kôrô vérifie chaque répétiteur, vous en
            propose trois, et vous montre après chaque cours ce que votre enfant a vraiment appris.
          </p>
          <Link href="/besoin" className="mt-4 inline-block font-bold text-bic underline decoration-2 underline-offset-4">
            Décrire le besoin de mon enfant
          </Link>
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl">Vous donnez des cours</h2>
          <p className="mt-3 text-lg leading-8 text-gris">
            Étudiant ou enseignant, créez votre profil gratuitement : matières, niveaux, communes. Une fois vérifié, l&apos;équipe
            vous propose aux familles qui vous correspondent. Vos fiches de suivi et vos avis construisent votre réputation.
          </p>
          <Link href="/inscription?role=repetiteur" className="mt-4 inline-block font-bold text-bic underline decoration-2 underline-offset-4">
            Créer un compte répétiteur
          </Link>
        </div>
      </section>
    </>
  );
}
