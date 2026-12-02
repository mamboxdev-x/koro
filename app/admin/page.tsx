import { redirect } from "next/navigation";
import { verifierRepetiteur } from "@/lib/actions-repetiteurs";
import { sessionObligatoire } from "@/lib/session";
import { modesTexte, type ProfilRepetiteur } from "@/lib/repetiteurs";

export const metadata = { title: "Administration" };
export const dynamic = "force-dynamic";

type Ligne = { id: string; nom: string; verifie: boolean; cree_le: string; profils_repetiteurs: ProfilRepetiteur | null };

export default async function Admin() {
  const { supabase, profil } = await sessionObligatoire("/admin");
  if (profil.role !== "admin") redirect("/tableau-de-bord");
  const { data } = await supabase
    .from("profils")
    .select("id, nom, verifie, cree_le, profils_repetiteurs(*)")
    .eq("role", "repetiteur")
    .order("verifie")
    .order("cree_le", { ascending: false })
    .limit(200);
  const lignes = (data ?? []) as unknown as Ligne[];

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="text-4xl">Administration</h1>
      <h2 className="mt-6 text-2xl">Vérification des répétiteurs</h2>
      <p className="mt-2 text-gris">Vérifie les études et la présentation avant d&apos;accepter. Un répétiteur vérifié devient visible s&apos;il a publié son profil.</p>
      <div className="mt-8 space-y-4">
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
              <form action={verifierRepetiteur.bind(null, l.id, !l.verifie)} className="mt-4">
                <button className={l.verifie ? "text-sm font-bold text-rouge underline" : "bouton"}>
                  {l.verifie ? "Retirer la vérification" : "Marquer comme vérifié"}
                </button>
              </form>
            </article>
          );
        })}
      </div>
    </div>
  );
}
