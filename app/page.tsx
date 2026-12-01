import Image from "next/image";
import Link from "next/link";
import { Motif } from "@/components/Motif";
import { PHOTO_ACCUEIL, PORTRAITS } from "@/lib/photos";

/** Aperçu de la classe Kôrô, tel que l'élève la voit sur son téléphone. */
function ApercuClasse() {
  return (
    <div className="w-full max-w-[22rem] overflow-hidden rounded-2xl bg-nuit text-white shadow-[0_30px_60px_-30px_rgba(14,27,61,0.6)]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-sm font-bold">Fonctions logarithmes</p>
          <p className="text-xs text-white/60">Terminale D, avec M. Koné</p>
        </div>
        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[11px]">Éco data</span>
      </div>
      <div className="m-3 rounded-lg bg-white p-4 text-encre">
        <p className="text-[11px] font-bold text-gris">Écran partagé</p>
        <p className="mt-2 text-sm font-bold">Résoudre dans ℝ :</p>
        <p className="text-sm">ln(x) + ln(x − 1) = ln 6</p>
        <p className="mt-3 text-sm">Domaine : x &gt; 1</p>
        <p className="text-sm">x² − x − 6 = 0, donc x = 3</p>
      </div>
      <div className="space-y-2 px-4 pb-3 text-xs">
        <p className="text-white/60">12 élèves présents</p>
        <p>
          <span className="font-bold">Awa :</span> Monsieur, pourquoi on enlève −2&nbsp;?
        </p>
        <p className="flex items-center justify-between">
          <span>Yao a levé la main</span>
          <span className="rounded bg-bic px-1.5 py-0.5 font-bold">main levée</span>
        </p>
      </div>
      <div className="flex justify-center gap-2 border-t border-white/10 px-3 py-3 text-[11px] font-bold">
        <span className="rounded-full bg-white px-3 py-1.5 text-nuit">Micro</span>
        <span className="rounded-full bg-white/10 px-3 py-1.5">Lever la main</span>
        <span className="rounded-full bg-rouge px-3 py-1.5">Quitter</span>
      </div>
    </div>
  );
}

const ETAPES = [
  { titre: "Le répétiteur programme la séance", texte: "Il choisit la matière, le niveau et l'heure. Kôrô lui donne un code de six lettres." },
  { titre: "Il envoie le code à ses élèves", texte: "Par SMS ou sur WhatsApp, comme il le fait déjà." },
  {
    titre: "Tout le monde entre en classe",
    texte: "Depuis un téléphone ou un ordinateur. On s'entend, le répétiteur montre son écran, et ceux qui n'osent pas parler écrivent leur question.",
  },
];

export default function Accueil() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-12 md:grid-cols-[1.15fr_1fr] md:pb-24 md:pt-20">
          <div>
            <h1 className="text-[3.1rem] leading-[0.98] text-nuit md:text-[5.2rem]">
              Cocody.
              <br />
              Yopougon.
              <br />
              Bouaké.
              <br />
              <span className="text-bic">Chez toi.</span>
            </h1>
            <p className="mt-8 max-w-[32rem] text-lg leading-relaxed text-gris">
              Kôrô te met en relation avec des répétiteurs sérieux, à domicile ou en ligne. Les cours en ligne se passent
              ici, dans une vraie salle de classe, et consomment peu de data.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/inscription?role=eleve" className="bouton text-base">
                Créer mon compte
              </Link>
              <Link href="/inscription?role=repetiteur" className="lien">
                Je donne des cours
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center md:justify-end">
            <Motif className="absolute -right-5 top-1/2 h-[115%] w-[70%] -translate-y-1/2" opacite={0.55} />
            {PHOTO_ACCUEIL ? (
              <div className="relative w-full max-w-md">
                <Image
                  src={PHOTO_ACCUEIL.src}
                  alt={PHOTO_ACCUEIL.alt}
                  width={900}
                  height={1100}
                  priority
                  className="aspect-[4/5] w-full rounded-2xl object-cover"
                />
                <div className="absolute -bottom-10 -left-6 w-64 scale-90 md:-left-16">
                  <ApercuClasse />
                </div>
              </div>
            ) : (
              <div className="relative">
                <ApercuClasse />
              </div>
            )}
          </div>
        </div>
      </section>

      {PORTRAITS.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <h2 className="text-3xl text-nuit md:text-4xl">Ils font Kôrô</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {PORTRAITS.map((p) => (
              <figure key={p.src}>
                <Image src={p.src} alt={p.alt} width={600} height={750} className="aspect-[4/5] w-full rounded-xl object-cover" />
                {p.legende && <figcaption className="mt-3 text-gris">{p.legende}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-ligne bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1fr_1.5fr] md:py-24">
          <h2 className="text-3xl text-nuit md:text-4xl">Un cours en ligne, en trois étapes</h2>
          <ol className="space-y-8">
            {ETAPES.map((e, i) => (
              <li key={e.titre} className="grid grid-cols-[2.75rem_1fr] gap-3">
                <span className="grid size-9 place-items-center rounded-full border-[1.5px] border-nuit text-sm font-extrabold text-nuit">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl text-nuit">{e.titre}</h3>
                  <p className="mt-1 text-lg leading-relaxed text-gris">{e.texte}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative overflow-hidden bg-nuit text-white">
        <Motif className="absolute inset-y-0 right-0 hidden h-full w-[12%] lg:block" couleur="#ffffff" opacite={0.12} />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-[1fr_1.5fr] md:py-24">
          <h2 className="text-3xl md:text-4xl">Un forfait de 1&nbsp;Go, ça part vite.</h2>
          <div className="max-w-xl space-y-4 text-lg leading-relaxed text-white/80">
            <p>
              Dans la classe, le mode économie de data est activé d&apos;office. Tu entends ton répétiteur et tu vois ce
              qu&apos;il montre à l&apos;écran, sans télécharger les caméras de toute la classe.
            </p>
            <p>Sur le wifi, tu le coupes en un geste et tu vois tout le monde.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h2 className="text-2xl text-nuit md:text-3xl">Vous êtes parent</h2>
          <p className="mt-3 text-lg leading-relaxed text-gris">
            Vous payez des cours, vous voulez savoir s&apos;ils servent. Bientôt, vous verrez sur Kôrô les séances de votre
            enfant et les notions qu&apos;il a travaillées.
          </p>
          <Link href="/inscription?role=parent" className="lien mt-4 inline-block">
            Créer un compte parent
          </Link>
        </div>
        <div>
          <h2 className="text-2xl text-nuit md:text-3xl">Vous donnez des cours</h2>
          <p className="mt-3 text-lg leading-relaxed text-gris">
            Faites cours en ligne sans vous déplacer, dans une vraie salle de classe et pas un appel vidéo bricolé.
            Programmer une séance prend une minute.
          </p>
          <Link href="/inscription?role=repetiteur" className="lien mt-4 inline-block">
            Créer un compte répétiteur
          </Link>
        </div>
      </section>
    </>
  );
}
