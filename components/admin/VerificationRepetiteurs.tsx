import { enregistrerVerification } from "@/lib/actions-agence";
import { POINTS_VERIFICATION, type Verification } from "@/lib/agence";
import { modesTexte, type ProfilRepetiteur } from "@/lib/repetiteurs";
import type { createClient } from "@/lib/supabase/server";

type Ligne = { id: string; nom: string; verifie: boolean; cree_le: string; profils_repetiteurs: ProfilRepetiteur | null };

export default async function VerificationRepetiteurs({ supabase }: { supabase: Awaited<ReturnType<typeof createClient>> }) {
  const { data } = await supabase
    .from("profils")
    .select("id, nom, verifie, cree_le, profils_repetiteurs(*)")
    .eq("role", "repetiteur")
    .order("verifie")
    .order("cree_le", { ascending: false })
    .limit(200);
  const lignes = (data ?? []) as unknown as Ligne[];
  const { data: v } = await supabase.from("verifications").select("id, identite, diplome, casier, references_ok, test_matiere");
  const verifs = new Map(((v ?? []) as Verification[]).map((x) => [x.id, x]));
  return (
    <section>
      <p className="text-gris">
        Coche chaque point seulement après l&apos;avoir contrôlé. Le répétiteur devient visible quand l&apos;identité, le diplôme et le casier judiciaire sont
        vérifiés (et qu&apos;il a publié son profil). Les familles voient exactement les points cochés.
      </p>
      <ul className="mt-3 list-disc pl-5 text-sm text-gris">
        <li>Diplôme : authentification en ligne sur le site du MESRS, ou original présenté en entretien.</li>
        <li>Casier judiciaire : extrait demandé par le répétiteur sur e-justice.ci, à montrer.</li>
        <li>Références : appeler deux personnes (parents d&apos;anciens élèves, enseignant, école).</li>
      </ul>
      <div className="mt-6 space-y-4">
        {lignes.length === 0 && <p className="text-gris">Aucun répétiteur inscrit pour l&apos;instant.</p>}
        {lignes.map((l) => {
          const r = l.profils_repetiteurs;
          return (
            <article key={l.id} className="rounded-xl border-2 border-ligne bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-extrabold">{l.nom}</p>
                  <p className="text-sm text-gris">{r ? `${r.etudes || "Études non renseignées"}, ${modesTexte(r)}` : "Profil pas encore rempli"}</p>
                </div>
                <span className={`rounded px-2 py-1 text-sm font-bold ${l.verifie ? "bg-bic/10 text-bic" : "bg-rouge/10 text-rouge"}`}>
                  {l.verifie ? "Vérifié" : "À vérifier"}
                </span>
              </div>
              {r && (
                <>
                  <p className="mt-3 text-sm"><strong>Matières :</strong> {r.matieres.join(", ") || "aucune"}</p>
                  <p className="mt-2 whitespace-pre-line text-sm text-gris">{r.bio || "Pas de présentation."}</p>
                </>
              )}
              <form action={enregistrerVerification.bind(null, l.id)} className="mt-4">
                <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
                  <legend className="sr-only">Points vérifiés</legend>
                  {POINTS_VERIFICATION.map((pt) => (
                    <label key={pt.cle} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name={pt.cle} defaultChecked={verifs.get(l.id)?.[pt.cle] ?? false} className="size-4 accent-[var(--color-bic)]" />
                      {pt.detail}
                    </label>
                  ))}
                </fieldset>
                <button className="bouton mt-3 !py-2">Enregistrer la vérification</button>
              </form>
            </article>
          );
        })}
      </div>
    </section>
  );
}
