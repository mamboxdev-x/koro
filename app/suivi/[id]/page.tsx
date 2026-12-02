import Link from "next/link";
import { notFound } from "next/navigation";
import { FormulaireAvis, FormulaireRemplacement, FormulaireSuivi } from "@/components/FormulairesAgence";
import { MAITRISE, progression, type Avis, type Suivi } from "@/lib/agence";
import { ouvrirClasse } from "@/lib/actions-agence";
import { fenetreClasse } from "@/lib/seances";
import { ajouterJours, aujourdhuiAbidjan, duree, occurrences, type Creneau } from "@/lib/emploi";
import { supprimerCreneau } from "@/lib/actions-agence";
import { FormulaireCreneau } from "@/components/FormulairesEmploi";
import { HeureLocale } from "@/components/HeureLocale";
import { sessionObligatoire } from "@/lib/session";

export const metadata = { title: "Suivi des cours", robots: { index: false } };
export const dynamic = "force-dynamic";

type Demande = {
  id: string;
  famille_id: string;
  repetiteur_id: string;
  matiere: string;
  niveau: string;
  statut: string;
  famille: { nom: string } | null;
  repetiteur: { nom: string } | null;
};

const date = (d: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

export default async function PageSuivi({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ classe?: string }> }) {
  const { id } = await params;
  const { classe } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, user, profil } = await sessionObligatoire(`/suivi/${id}`);

  const { data } = await supabase
    .from("demandes")
    .select("id, famille_id, repetiteur_id, matiere, niveau, statut, famille:profils!demandes_famille_id_fkey(nom), repetiteur:profils!demandes_repetiteur_id_fkey(nom)")
    .eq("id", id)
    .maybeSingle();
  const d = data as unknown as Demande | null;
  if (!d || d.statut !== "acceptee") notFound();
  const estRepetiteur = d.repetiteur_id === user.id;
  const estFamille = d.famille_id === user.id;
  if (!estRepetiteur && !estFamille && profil.role !== "admin") notFound();

  const [suivisRes, avisRes, besoinRes, profRes, seancesRes, creneauxRes] = await Promise.all([
    supabase.from("suivis").select("*").eq("demande_id", id).order("date_cours", { ascending: false }).order("cree_le", { ascending: false }),
    supabase.from("avis").select("id, note, commentaire, matiere, nb_cours, cree_le").eq("demande_id", id).maybeSingle(),
    estFamille ? supabase.from("besoins").select("id, statut").eq("demande_id", id).eq("statut", "choisi").maybeSingle() : Promise.resolve({ data: null }),
    estRepetiteur ? supabase.from("profils_repetiteurs").select("matieres").eq("id", user.id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("seances").select("id, debut, duree_min, statut").eq("demande_id", id).eq("statut", "prevue").order("debut", { ascending: false }).limit(3),
    supabase.from("creneaux").select("*").eq("demande_id", id).order("jour").order("heure"),
  ]);
  const creneaux = (creneauxRes.data ?? []) as Creneau[];
  const auj = aujourdhuiAbidjan();
  const prochaines = occurrences(creneaux, [], auj, ajouterJours(auj, 6));
  const classeOuverte = ((seancesRes.data ?? []) as { id: string; debut: string; duree_min: number }[]).find((x) => fenetreClasse(x).etat === "ouverte");
  const suivis = (suivisRes.data ?? []) as Suivi[];
  const avis = avisRes.data as Avis | null;
  const prog = progression(suivis);
  const cours = suivis.filter((s) => s.present);
  const heures = Math.round((cours.reduce((a, s) => a + s.duree_min, 0) / 60) * 10) / 10;
  const autre = estRepetiteur ? d.famille?.nom : d.repetiteur?.nom;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/tableau-de-bord" className="text-sm font-bold text-gris hover:underline">← Mon espace</Link>
      <h1 className="mt-4 text-4xl">Suivi des cours</h1>
      <p className="mt-2 text-lg text-gris">
        {d.matiere}, {d.niveau}. {estRepetiteur ? "Famille" : "Répétiteur"} : <strong className="text-encre">{autre}</strong>
      </p>
      <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-2">
        <div><dt className="text-sm text-gris">Cours suivis</dt><dd className="text-3xl font-extrabold">{cours.length}</dd></div>
        <div><dt className="text-sm text-gris">Heures</dt><dd className="text-3xl font-extrabold">{heures}</dd></div>
        <div><dt className="text-sm text-gris">Absences</dt><dd className="text-3xl font-extrabold">{suivis.length - cours.length}</dd></div>
      </dl>

      <section className="mt-8 rounded-xl border-2 border-bic bg-bic/5 p-5">
        <h2 className="text-2xl">Cours en ligne</h2>
        {classe === "erreur" && <p role="alert" className="mt-2 font-bold text-rouge">La classe n&apos;a pas pu s&apos;ouvrir. Réessaie dans un instant.</p>}
        {classeOuverte ? (
          <>
            <p className="mt-1">La classe est ouverte.</p>
            <Link href={`/seance/${classeOuverte.id}/classe`} className="bouton mt-3">
              {estRepetiteur ? "Retourner en classe" : "Rejoindre la classe"}
            </Link>
          </>
        ) : estRepetiteur ? (
          <>
            <p className="mt-1 text-gris">Un clic, et la classe s&apos;ouvre. La famille voit aussitôt un bouton « Rejoindre » sur cette page : pas de code, pas d&apos;horaire à régler.</p>
            <form action={ouvrirClasse.bind(null, d.id)} className="mt-3">
              <button className="bouton">Ouvrir la classe maintenant</button>
            </form>
          </>
        ) : (
          <p className="mt-1 text-gris">
            Quand {d.repetiteur?.nom.split(" ")[0]} ouvre la classe, un bouton « Rejoindre la classe » apparaît ici. Rechargez la page à l&apos;heure du cours.
          </p>
        )}
      </section>

      <section id="emploi" className="mt-8 scroll-mt-24 rounded-xl border-2 border-ligne bg-white p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl">Emploi du temps de ce cours</h2>
          <Link href="/emploi-du-temps" className="lien text-sm">Voir toute ma semaine</Link>
        </div>
        {creneaux.length === 0 ? (
          <p className="mt-2 text-gris">{estRepetiteur ? "Ajoute les créneaux convenus avec la famille : ils reviennent chaque semaine." : "Le répétiteur n'a pas encore fixé les créneaux."}</p>
        ) : (
          <ul className="mt-3 divide-y divide-ligne">
            {creneaux.map((c) => {
              const o = prochaines.find((x) => x.creneau.id === c.id);
              return (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span>
                    <strong className="capitalize">{o ? <>Chaque <HeureLocale iso={o.debutIso} format="jourHeure" /></> : `Jour ${c.jour}`}</strong>
                    <span className="text-gris"> · {duree(c.duree_min)} · {c.mode === "en_ligne" ? "en ligne" : "à la maison"}</span>
                  </span>
                  {estRepetiteur && (
                    <form action={supprimerCreneau.bind(null, c.id, d.id)}>
                      <button className="text-sm text-rouge underline">Retirer</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {estRepetiteur && (
          <div className="mt-4 border-t-2 border-ligne pt-4">
            <FormulaireCreneau demandeId={d.id} modeParDefaut="domicile" />
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">Progrès par compétence</h2>
        {prog.length === 0 ? (
          <p className="mt-3 rounded-xl border-2 border-dashed border-ligne p-6 text-gris">
            {estRepetiteur ? "Après chaque cours, remplis la fiche ci-dessous : la famille verra les progrès ici." : "Les progrès apparaîtront ici après le premier cours."}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border-2 border-ligne bg-white">
            <table className="w-full text-left">
              <thead className="border-b-2 border-ligne text-sm text-gris">
                <tr><th className="p-3">Compétence</th><th className="p-3">Évolution, cours après cours</th><th className="p-3">Aujourd&apos;hui</th></tr>
              </thead>
              <tbody>
                {prog.map((c) => {
                  const dernier = c.niveaux[c.niveaux.length - 1].niveau;
                  const premier = c.niveaux[0].niveau;
                  return (
                    <tr key={`${c.matiere}${c.nom}`} className="border-b border-ligne last:border-0">
                      <td className="p-3"><span className="font-bold">{c.nom}</span><span className="block text-xs text-gris">{c.matiere}</span></td>
                      <td className="p-3">
                        <div className="flex items-end gap-1" aria-label={c.niveaux.map((n) => MAITRISE[n.niveau].court).join(", ")}>
                          {c.niveaux.slice(-12).map((n, i) => (
                            <span key={i} title={`${date(n.date)} : ${MAITRISE[n.niveau].court}`} className={`w-4 rounded-sm ${MAITRISE[n.niveau].couleur}`} style={{ height: `${n.niveau * 8}px` }} />
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-sm font-bold">
                        {MAITRISE[dernier].court}
                        {dernier > premier && <span className="ml-1 text-bic">↑</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-12 grid gap-10 md:grid-cols-[1.2fr_1fr]">
        <section>
          <h2 className="text-2xl">Fiches des cours</h2>
          {suivis.length === 0 && <p className="mt-3 text-gris">Aucune fiche pour l&apos;instant.</p>}
          <div className="mt-4 space-y-4">
            {suivis.map((s) => (
              <article key={s.id} className="rounded-xl border-2 border-ligne bg-white p-5">
                <p className="font-extrabold capitalize">{date(s.date_cours)}</p>
                <p className="text-sm text-gris">{s.matiere}, {s.duree_min} min{s.present ? "" : ". Élève absent."}</p>
                {s.competences.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {s.competences.map((c) => (
                      <li key={c.nom} className="rounded-full border-2 border-ligne px-3 py-0.5 text-sm">
                        {c.nom} : <strong>{MAITRISE[c.niveau].court}</strong>
                      </li>
                    ))}
                  </ul>
                )}
                {s.points_forts && <p className="mt-3"><strong>Points forts.</strong> {s.points_forts}</p>}
                {s.a_travailler && <p className="mt-2"><strong>À travailler.</strong> {s.a_travailler}</p>}
                {s.devoirs && <p className="mt-2"><strong>Devoirs.</strong> {s.devoirs}</p>}
              </article>
            ))}
          </div>
        </section>

        <aside className="space-y-8">
          {estRepetiteur && (
            <section className="rounded-xl border-2 border-bic bg-white p-6">
              <h2 className="text-2xl">Fiche du cours</h2>
              <p className="mb-5 mt-1 text-gris">À remplir à la fin de chaque cours. Deux minutes, et les parents voient le travail fait.</p>
              <FormulaireSuivi demandeId={d.id} matieres={(profRes.data as { matieres: string[] } | null)?.matieres ?? [d.matiere]} />
            </section>
          )}
          {estFamille && (
            <section className="rounded-xl border-2 border-ligne bg-white p-6">
              <h2 className="text-2xl">Votre avis</h2>
              {cours.length === 0 ? (
                <p className="mt-2 text-gris">Vous pourrez noter {d.repetiteur?.nom.split(" ")[0]} après le premier cours.</p>
              ) : (
                <>
                  <p className="mb-4 mt-1 text-gris">Seules les familles qui ont eu de vrais cours peuvent noter. C&apos;est ce qui rend les avis fiables.</p>
                  <FormulaireAvis demandeId={d.id} note={avis?.note} commentaire={avis?.commentaire} />
                </>
              )}
            </section>
          )}
          {estFamille && besoinRes.data && (
            <section className="rounded-xl border-2 border-ligne bg-white p-6">
              <h2 className="text-xl">La garantie Kôrô</h2>
              <p className="mb-3 mt-1 text-gris">Le répétiteur ne convient pas ? On vous en propose un autre sous 72 heures.</p>
              <FormulaireRemplacement besoinId={(besoinRes.data as { id: string }).id} />
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
