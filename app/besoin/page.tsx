import Link from "next/link";
import { FormulaireBesoin } from "@/components/FormulairesAgence";
import { session } from "@/lib/session";

export const metadata = {
  title: "Trouver le bon répétiteur pour votre enfant",
  description: "Décrivez le besoin de votre enfant : l'équipe Kôrô vous propose jusqu'à 3 répétiteurs vérifiés, près de chez vous ou en ligne.",
};
export const dynamic = "force-dynamic";

const ETAPES = [
  ["Vous décrivez le besoin", "Classe, matières, commune, horaires. Deux minutes."],
  ["On vous propose 3 répétiteurs", "Vérifiés par l'équipe, choisis pour votre enfant, sous 48 heures."],
  ["Vous choisissez", "Le répétiteur confirme, et vous fixez le premier cours."],
  ["Vous suivez les progrès", "Après chaque cours, une fiche par compétence. Pas convaincu ? On remplace."],
];

export default async function Besoin() {
  const s = await session();
  const famille = s && (s.profil.role === "eleve" || s.profil.role === "parent");
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="grid gap-12 md:grid-cols-[1.3fr_1fr]">
        <section>
          <h1 className="text-4xl md:text-5xl">Trouvons le bon répétiteur pour votre enfant</h1>
          <p className="mt-3 text-lg text-gris">Décrivez le besoin. L&apos;équipe Kôrô choisit pour vous parmi ses répétiteurs vérifiés.</p>
          <div className="mt-8 rounded-xl border-2 border-ligne bg-white p-6">
            {famille ? (
              <FormulaireBesoin telephone="" />
            ) : s ? (
              <p className="text-gris">Cette demande se fait depuis un compte élève ou parent.</p>
            ) : (
              <>
                <p className="text-lg font-bold">Créez votre compte parent pour envoyer votre demande.</p>
                <p className="mt-1 text-gris">C&apos;est gratuit, et vous suivez ensuite tout depuis votre espace.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/inscription?role=parent&next=/besoin" className="bouton">Créer un compte</Link>
                  <Link href="/connexion?next=/besoin" className="bouton bouton-clair">Se connecter</Link>
                </div>
              </>
            )}
          </div>
        </section>
        <aside className="h-fit">
          <h2 className="text-2xl">Comment ça se passe</h2>
          <ol className="mt-5 space-y-5">
            {ETAPES.map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bic font-extrabold text-white">{i + 1}</span>
                <span>
                  <span className="block font-bold">{t}</span>
                  <span className="text-gris">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-xl border-2 border-bic bg-bic/5 p-5">
            <p className="font-extrabold text-bic">La garantie Kôrô</p>
            <p className="mt-1">Le premier cours ne convient pas ? On vous propose un autre répétiteur sous 72 heures.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
