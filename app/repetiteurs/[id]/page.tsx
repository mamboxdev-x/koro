import Link from "next/link";
import { notFound } from "next/navigation";
import { FormulaireDemande } from "@/components/FormulairesRepetiteurs";
import { session } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { COLONNES_FICHE, fcfa, modesTexte, type FicheRepetiteur } from "@/lib/repetiteurs";

export const dynamic = "force-dynamic";

export default async function FicheRepetiteur({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("profils_repetiteurs").select(COLONNES_FICHE).eq("id", id).maybeSingle();
  if (!data) notFound();
  const r = data as unknown as FicheRepetiteur;
  const s = await session();
  const estMoi = s?.user.id === r.id;
  const peutDemander = s && (s.profil.role === "eleve" || s.profil.role === "parent");

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/repetiteurs" className="text-sm font-bold text-gris hover:underline">
        ← Tous les répétiteurs
      </Link>
      <div className="mt-6 grid gap-12 md:grid-cols-[1.4fr_1fr]">
        <article>
          <h1 className="text-4xl md:text-5xl">{r.profils?.nom}</h1>
          <p className="mt-2 text-lg text-gris">{r.etudes}</p>
          {r.profils?.verifie && <p className="mt-3 inline-block rounded bg-bic/10 px-2 py-1 text-sm font-bold text-bic">Profil vérifié par Kôrô</p>}

          <dl className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-gris">Matières</dt>
              <dd className="font-bold">{r.matieres.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-sm text-gris">Niveaux</dt>
              <dd className="font-bold">{r.niveaux.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-sm text-gris">Cours</dt>
              <dd className="font-bold">{modesTexte(r)}</dd>
            </div>
            {r.a_domicile && r.communes.length > 0 && (
              <div>
                <dt className="text-sm text-gris">Se déplace à</dt>
                <dd className="font-bold">{r.communes.join(", ")}</dd>
              </div>
            )}
            {r.tarif_heure && (
              <div>
                <dt className="text-sm text-gris">Tarif indicatif</dt>
                <dd className="font-bold">{fcfa(r.tarif_heure)} par heure</dd>
              </div>
            )}
            {r.experience_ans !== null && (
              <div>
                <dt className="text-sm text-gris">Expérience</dt>
                <dd className="font-bold">{r.experience_ans === 0 ? "Débute" : `${r.experience_ans} an${r.experience_ans > 1 ? "s" : ""}`}</dd>
              </div>
            )}
          </dl>

          <h2 className="mt-10 text-2xl">Présentation</h2>
          <p className="mt-2 whitespace-pre-line text-lg leading-8">{r.bio}</p>
        </article>

        <aside className="h-fit rounded-xl border-2 border-ligne bg-white p-6">
          <h2 className="text-2xl">Demander un cours</h2>
          <p className="mb-5 mt-1 text-gris">
            Décris ton besoin. Si {r.profils?.nom.split(" ")[0]} accepte, vous recevez chacun le numéro de l&apos;autre pour vous mettre
            d&apos;accord : à la maison ou en ligne.
          </p>
          {estMoi ? (
            <Link href="/profil" className="bouton">Modifier mon profil</Link>
          ) : peutDemander ? (
            <FormulaireDemande
              repetiteurId={r.id}
              matieres={r.matieres}
              niveaux={r.niveaux}
              communes={r.communes}
              aDomicile={r.a_domicile}
              enLigne={r.en_ligne}
            />
          ) : s ? (
            <p className="text-gris">Les demandes se font depuis un compte élève ou parent.</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Link href={`/inscription?role=parent&next=/repetiteurs/${r.id}`} className="bouton">Créer un compte</Link>
              <Link href={`/connexion?next=/repetiteurs/${r.id}`} className="bouton bouton-clair">Se connecter</Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
