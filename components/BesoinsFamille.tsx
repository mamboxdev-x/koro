import Link from "next/link";
import { annulerBesoin, choisirRepetiteur } from "@/lib/actions-agence";
import { moyenne, POINTS_VERIFICATION, STATUTS_BESOIN, type Besoin, type Verification } from "@/lib/agence";
import { fcfa, MODES } from "@/lib/repetiteurs";
import type { createClient } from "@/lib/supabase/server";

type Proposition = {
  besoin_id: string;
  repetiteur_id: string;
  rang: number;
  mot: string;
  profils: { nom: string } | null;
};
type Fiche = { id: string; etudes: string; matieres: string[]; tarif_heure: number | null; experience_ans: number | null };

// Les demandes « trouvez-moi un répétiteur » d'une famille, avec les propositions de l'équipe.
export default async function BesoinsFamille({ supabase, userId }: { supabase: Awaited<ReturnType<typeof createClient>>; userId: string }) {
  const { data } = await supabase.from("besoins").select("*").eq("famille_id", userId).neq("statut", "annule").order("cree_le", { ascending: false }).limit(20);
  const besoins = (data ?? []) as Besoin[];
  if (!besoins.length) return null;

  const ouverts = besoins.filter((b) => b.statut === "propose").map((b) => b.id);
  const { data: props } = ouverts.length
    ? await supabase.from("propositions").select("besoin_id, repetiteur_id, rang, mot, profils!propositions_repetiteur_id_fkey(nom)").in("besoin_id", ouverts).order("rang")
    : { data: [] };
  const propositions = (props ?? []) as unknown as Proposition[];
  const ids = [...new Set(propositions.map((p) => p.repetiteur_id))];
  const [fichesRes, verifsRes, avisRes] = ids.length
    ? await Promise.all([
        supabase.from("profils_repetiteurs").select("id, etudes, matieres, tarif_heure, experience_ans").in("id", ids),
        supabase.from("verifications").select("id, identite, diplome, casier, references_ok, test_matiere").in("id", ids),
        supabase.from("avis").select("repetiteur_id, note").in("repetiteur_id", ids),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  const fiches = new Map(((fichesRes.data ?? []) as Fiche[]).map((f) => [f.id, f]));
  const verifs = new Map(((verifsRes.data ?? []) as Verification[]).map((v) => [v.id, v]));
  const notes = new Map<string, number[]>();
  ((avisRes.data ?? []) as { repetiteur_id: string; note: number }[]).forEach((a) => notes.set(a.repetiteur_id, [...(notes.get(a.repetiteur_id) ?? []), a.note]));

  return (
    <section className="mt-10">
      <h2 className="text-2xl">Mes demandes à l&apos;équipe Kôrô</h2>
      <div className="mt-3 space-y-4">
        {besoins.map((b) => {
          const mesProps = propositions.filter((p) => p.besoin_id === b.id);
          return (
            <article key={b.id} className="rounded-xl border-2 border-ligne bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-extrabold">{b.eleve_prenom}, {b.niveau}</p>
                  <p className="text-sm text-gris">
                    {b.matieres.join(", ")}. {MODES[b.mode]}{b.commune ? ` à ${b.commune}` : ""}.
                  </p>
                </div>
                <span className={`rounded px-2 py-0.5 text-sm font-bold ${b.statut === "propose" ? "bg-surligneur text-encre" : b.statut === "choisi" ? "bg-bic/10 text-bic" : "bg-ligne text-encre"}`}>
                  {b.remplacement && b.statut === "nouveau" ? "Remplacement en cours" : STATUTS_BESOIN[b.statut]}
                </span>
              </div>

              {b.statut === "nouveau" && (
                <p className="mt-3 text-gris">
                  {b.remplacement
                    ? "C'est noté. L'équipe vous propose un autre répétiteur sous 72 heures."
                    : "L'équipe Kôrô étudie votre demande et vous propose jusqu'à 3 répétiteurs vérifiés sous 48 heures."}
                </p>
              )}

              {b.statut === "propose" && (
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {mesProps.map((p) => {
                    const f = fiches.get(p.repetiteur_id);
                    const v = verifs.get(p.repetiteur_id);
                    const m = moyenne(notes.get(p.repetiteur_id) ?? []);
                    const points = v ? POINTS_VERIFICATION.filter((x) => v[x.cle]) : [];
                    return (
                      <div key={p.repetiteur_id} className="flex flex-col rounded-lg border-2 border-ligne p-4">
                        <Link href={`/repetiteurs/${p.repetiteur_id}`} className="text-lg font-extrabold hover:text-bic hover:underline">{p.profils?.nom}</Link>
                        <p className="text-sm text-gris">{f?.etudes}</p>
                        {m && <p className="mt-1 text-sm"><span className="text-bic">★</span> {m} / 5 ({notes.get(p.repetiteur_id)!.length} avis)</p>}
                        <p className="mt-2 text-sm"><strong>Vérifié :</strong> {points.map((x) => x.libelle.toLowerCase()).join(", ") || "en cours"}</p>
                        {f?.tarif_heure && <p className="text-sm"><strong>{fcfa(f.tarif_heure)}</strong> de l&apos;heure</p>}
                        {p.mot && <p className="mt-2 rounded bg-papier p-2 text-sm italic">« {p.mot} »</p>}
                        <form action={choisirRepetiteur.bind(null, b.id, p.repetiteur_id)} className="mt-auto pt-3">
                          <button className="bouton w-full !py-2">Choisir {p.profils?.nom.split(" ")[0]}</button>
                        </form>
                      </div>
                    );
                  })}
                </div>
              )}

              {b.statut === "choisi" && (
                <p className="mt-3 text-gris">
                  Le répétiteur a reçu votre demande. Dès qu&apos;il confirme, vous voyez son numéro dans « Mes demandes » ci-dessous.
                </p>
              )}

              {(b.statut === "nouveau" || b.statut === "propose") && (
                <form action={annulerBesoin.bind(null, b.id)} className="mt-3">
                  <button className="text-sm font-bold text-rouge underline">Annuler cette demande</button>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
