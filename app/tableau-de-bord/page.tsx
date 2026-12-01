import { CarteSeance } from "@/components/CarteSeance";
import { FormulaireCode, FormulaireSeance } from "@/components/Formulaires";
import { sessionObligatoire } from "@/lib/session";
import type { Seance } from "@/lib/seances";

export const metadata = { title: "Mon espace" };
export const dynamic = "force-dynamic";

const COLONNES = "id, repetiteur_id, titre, matiere, niveau, debut, duree_min, code, statut";

export default async function TableauDeBord() {
  const { supabase, user, profil } = await sessionObligatoire();
  const ilYaDeuxHeures = new Date(Date.now() - 2 * 3600_000).toISOString();

  let seances: Seance[] = [];
  if (profil.role === "repetiteur") {
    const { data } = await supabase.from("seances").select(COLONNES).eq("repetiteur_id", user.id).gte("debut", ilYaDeuxHeures).order("debut");
    seances = (data ?? []) as Seance[];
  } else if (profil.role === "eleve") {
    // La RLS ne renvoie que les séances où l'élève est inscrit.
    const { data } = await supabase.from("seances").select(COLONNES).gte("debut", ilYaDeuxHeures).order("debut");
    seances = (data ?? []) as Seance[];
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-4xl font-extrabold">Salut, {profil.nom.split(" ")[0]}.</h1>
      <p className="mt-2 text-lg text-gris">
        {profil.role === "repetiteur"
          ? "Tes séances à venir et celles d'aujourd'hui."
          : profil.role === "eleve"
            ? "Tes cours à venir. Garde le code que ton répétiteur t'envoie."
            : "Votre espace parent."}
      </p>

      <div className="mt-8 grid gap-10 md:grid-cols-[1fr_1.1fr]">
        <section>
          {profil.role === "repetiteur" && (
            <>
              <h2 className="text-2xl font-bold">Programmer une séance</h2>
              <p className="mb-4 mt-1 text-gris">Tu recevras un code à 6 caractères à donner à tes élèves.</p>
              <FormulaireSeance />
            </>
          )}
          {profil.role === "eleve" && (
            <>
              <h2 className="text-2xl font-bold">Rejoindre une séance</h2>
              <p className="mb-4 mt-1 text-gris">Entre le code que ton répétiteur t&apos;a donné.</p>
              <FormulaireCode />
            </>
          )}
          {profil.role === "parent" && (
            <>
              <h2 className="text-2xl font-bold">Suivre votre enfant</h2>
              <p className="mt-2 text-gris">
                Bientôt, vous pourrez relier le compte de votre enfant et voir ses séances et ses progrès.
              </p>
            </>
          )}
        </section>

        {profil.role !== "parent" && (
          <section>
            <h2 className="text-2xl font-bold">Mes prochaines séances</h2>
            {seances.length === 0 ? (
              <p className="mt-3 rounded-xl border-2 border-dashed border-ligne p-6 text-gris">
                {profil.role === "repetiteur"
                  ? "Aucune séance programmée. Crée la première à gauche."
                  : "Aucune séance pour l'instant. Demande le code à ton répétiteur."}
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {seances.map((s) => (
                  <CarteSeance key={s.id} s={s} />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
