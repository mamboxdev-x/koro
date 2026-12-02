import { FormulaireProposition, type Candidat } from "@/components/FormulairesAgence";
import { correspondance, moyenne, STATUTS_BESOIN, type Besoin, type Verification } from "@/lib/agence";
import { fcfa, MODES, type ProfilRepetiteur } from "@/lib/repetiteurs";
import type { createClient } from "@/lib/supabase/server";

type Rep = ProfilRepetiteur & { profils: { nom: string; verifie: boolean } | null };

const quand = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan" }).format(new Date(iso));

// Les familles qui attendent des propositions, avec les répétiteurs classés par correspondance.
export default async function Besoins({ supabase }: { supabase: Awaited<ReturnType<typeof createClient>> }) {
  const [besoinsRes, repsRes, verifsRes, avisRes] = await Promise.all([
    supabase.from("besoins").select("*, famille:profils!besoins_famille_id_fkey(nom)").in("statut", ["nouveau", "propose"]).order("remplacement", { ascending: false }).order("cree_le").limit(100),
    supabase.from("profils_repetiteurs").select("*, profils!inner(nom, verifie)").eq("publie", true).eq("profils.verifie", true).limit(500),
    supabase.from("verifications").select("id, identite, diplome, casier, references_ok, test_matiere"),
    supabase.from("avis").select("repetiteur_id, note"),
  ]);
  const besoins = (besoinsRes.data ?? []) as (Besoin & { famille: { nom: string } | null })[];
  const reps = (repsRes.data ?? []) as unknown as Rep[];
  const verifs = new Map(((verifsRes.data ?? []) as Verification[]).map((v) => [v.id, v]));
  const notes = new Map<string, number[]>();
  ((avisRes.data ?? []) as { repetiteur_id: string; note: number }[]).forEach((a) => notes.set(a.repetiteur_id, [...(notes.get(a.repetiteur_id) ?? []), a.note]));
  const nbVerif = (id: string) => {
    const v = verifs.get(id);
    return v ? [v.identite, v.diplome, v.casier, v.references_ok, v.test_matiere].filter(Boolean).length : 0;
  };

  if (!besoins.length) return <p className="text-gris">Aucune famille n&apos;attend de proposition. Les nouvelles demandes arrivent ici.</p>;

  return (
    <section className="space-y-6">
      <p className="text-gris">
        Pour chaque famille, Kôrô classe les répétiteurs vérifiés par correspondance : matière, classe, commune, budget, vérification et avis. Coche 1 à 3
        répétiteurs, ajoute un mot pour la famille, puis propose. Appelle d&apos;abord le répétiteur pour confirmer qu&apos;il est disponible.
      </p>
      {besoins.map((b) => {
        const candidats: Candidat[] = reps
          .map((r) => {
            const note = moyenne(notes.get(r.id) ?? []);
            const verif = nbVerif(r.id);
            const { score, raisons } = correspondance(b, r, { verif, note });
            return { id: r.id, nom: r.profils?.nom ?? "", score, raisons, etudes: r.etudes, tarif: r.tarif_heure, note, verif };
          })
          .filter((c) => c.score >= 40)
          .sort((a, b2) => b2.score - a.score)
          .slice(0, 8);
        return (
          <article key={b.id} className={`rounded-xl border-2 bg-white p-5 ${b.remplacement ? "border-rouge" : "border-ligne"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-extrabold">
                  {b.eleve_prenom}, {b.niveau} <span className="font-normal text-gris">· famille {b.famille?.nom}</span>
                </p>
                <p className="text-sm text-gris">
                  {b.matieres.join(", ")}. {MODES[b.mode]}
                  {b.commune ? ` à ${b.commune}${b.quartier ? ` (${b.quartier})` : ""}` : ""}. {b.budget_seance ? `Budget ${fcfa(b.budget_seance)} la séance. ` : ""}
                  Reçu le {quand(b.cree_le)}.
                </p>
              </div>
              <span className={`rounded px-2 py-0.5 text-sm font-bold ${b.remplacement ? "bg-rouge/10 text-rouge" : "bg-ligne"}`}>
                {b.remplacement ? "Remplacement demandé" : STATUTS_BESOIN[b.statut]}
              </span>
            </div>
            {b.remplacement && b.raison_remplacement && <p className="mt-2 text-sm text-rouge"><strong>Raison :</strong> {b.raison_remplacement}</p>}
            <p className="mt-3 whitespace-pre-line">{b.objectif}</p>
            <p className="mt-2 text-sm"><strong>Créneaux :</strong> {b.creneaux}. <strong>Téléphone :</strong> <a href={`tel:${b.telephone.replace(/\s/g, "")}`} className="font-bold text-bic">{b.telephone}</a></p>
            <div className="mt-5">
              <p className="mb-2 font-bold">{b.statut === "propose" ? "Déjà proposé. Tu peux refaire une proposition :" : "Répétiteurs qui correspondent"}</p>
              <FormulaireProposition besoinId={b.id} candidats={candidats} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
