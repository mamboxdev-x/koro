import Link from "next/link";
import { AnnulerUneDate } from "@/components/FormulairesEmploi";
import { HeureLocale } from "@/components/HeureLocale";
import { ouvrirClasse, retablirDate } from "@/lib/actions-agence";
import { ajouterJours, aujourdhuiAbidjan, duree, JOURS, lundiDe, occurrences, type Annulation, type Creneau } from "@/lib/emploi";
import { sessionObligatoire } from "@/lib/session";

export const metadata = { title: "Mon emploi du temps", robots: { index: false } };
export const dynamic = "force-dynamic";

type Cours = {
  id: string;
  matiere: string;
  niveau: string;
  famille_id: string;
  repetiteur_id: string;
  famille: { nom: string } | null;
  repetiteur: { nom: string } | null;
};

const jourLong = (date: string) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export default async function EmploiDuTemps({ searchParams }: { searchParams: Promise<{ semaine?: string }> }) {
  const { semaine } = await searchParams;
  const { supabase, user } = await sessionObligatoire("/emploi-du-temps");

  const aujourdhui = aujourdhuiAbidjan();
  const lundi = lundiDe(semaine && /^\d{4}-\d{2}-\d{2}$/.test(semaine) ? semaine : aujourdhui);
  const dimanche = ajouterJours(lundi, 6);

  const { data: coursData } = await supabase
    .from("demandes")
    .select("id, matiere, niveau, famille_id, repetiteur_id, famille:profils!demandes_famille_id_fkey(nom), repetiteur:profils!demandes_repetiteur_id_fkey(nom)")
    .eq("statut", "acceptee")
    .or(`famille_id.eq.${user.id},repetiteur_id.eq.${user.id}`);
  const cours = (coursData ?? []) as unknown as Cours[];
  const parId = new Map(cours.map((c) => [c.id, c]));

  const { data: crData } = cours.length ? await supabase.from("creneaux").select("*").in("demande_id", cours.map((c) => c.id)) : { data: [] };
  const creneaux = (crData ?? []) as Creneau[];
  const { data: anData } = creneaux.length
    ? await supabase.from("creneaux_annules").select("*").in("creneau_id", creneaux.map((c) => c.id)).gte("date_cours", lundi).lte("date_cours", dimanche)
    : { data: [] };
  const occ = occurrences(creneaux, (anData ?? []) as Annulation[], lundi, dimanche);

  const total = occ.filter((o) => !o.annulation).reduce((a, o) => a + o.creneau.duree_min, 0);
  const maintenant = Date.now();

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/tableau-de-bord" className="text-sm font-bold text-gris hover:underline">← Mon espace</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Mon emploi du temps</h1>
          <p className="mt-1 text-gris">
            Semaine du {jourLong(lundi)}. {occ.length ? `${duree(total)} de cours prévus.` : ""} Heures affichées à l&apos;heure de ton téléphone.
          </p>
        </div>
        <nav className="flex gap-2" aria-label="Changer de semaine">
          <Link href={`/emploi-du-temps?semaine=${ajouterJours(lundi, -7)}`} className="bouton bouton-clair !py-2">← Semaine d&apos;avant</Link>
          {lundi !== lundiDe(aujourdhui) && <Link href="/emploi-du-temps" className="bouton bouton-clair !py-2">Cette semaine</Link>}
          <Link href={`/emploi-du-temps?semaine=${ajouterJours(lundi, 7)}`} className="bouton bouton-clair !py-2">Semaine d&apos;après →</Link>
        </nav>
      </div>

      {cours.length === 0 ? (
        <p className="mt-8 rounded-xl border-2 border-dashed border-ligne p-6 text-gris">
          Ton emploi du temps se remplit dès qu&apos;un cours est accepté et que le répétiteur a fixé ses créneaux.
        </p>
      ) : creneaux.length === 0 ? (
        <div className="mt-8 rounded-xl border-2 border-dashed border-ligne p-6">
          <p className="text-gris">Aucun créneau fixé pour l&apos;instant. Le répétiteur les ajoute depuis la page de suivi de chaque cours :</p>
          <ul className="mt-3 space-y-1">
            {cours.map((c) => (
              <li key={c.id}>
                <Link href={`/suivi/${c.id}#emploi`} className="lien">{c.matiere}, {c.repetiteur_id === user.id ? c.famille?.nom : c.repetiteur?.nom}</Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-8 grid gap-3 md:grid-cols-7">
          {JOURS.map((nomJour, i) => {
            const date = ajouterJours(lundi, i);
            const duJour = occ.filter((o) => o.date === date);
            const estAujourdhui = date === aujourdhui;
            return (
              <section key={date} className={`rounded-xl border-2 p-3 ${estAujourdhui ? "border-bic bg-bic/5" : "border-ligne bg-white"} ${duJour.length ? "" : "max-md:hidden"}`}>
                <h2 className={`text-sm font-extrabold ${estAujourdhui ? "text-bic" : ""}`}>
                  {nomJour} <span className="font-normal text-gris">{Number(date.slice(8))}</span>
                  {estAujourdhui && <span className="ml-1 text-xs">· aujourd&apos;hui</span>}
                </h2>
                <div className="mt-2 space-y-2">
                  {duJour.map((o) => {
                    const c = parId.get(o.creneau.demande_id)!;
                    const prof = c.repetiteur_id === user.id;
                    const avec = prof ? c.famille?.nom : c.repetiteur?.nom;
                    const debut = new Date(o.debutIso).getTime();
                    const fin = new Date(o.finIso).getTime();
                    const bientot = !o.annulation && o.creneau.mode === "en_ligne" && maintenant > debut - 15 * 60_000 && maintenant < fin;
                    const passe = fin < maintenant;
                    return (
                      <article key={o.creneau.id + o.date} className={`rounded-lg border-l-4 bg-papier p-2 text-sm ${o.annulation ? "border-ligne opacity-70" : o.creneau.mode === "en_ligne" ? "border-bic" : "border-rouge"}`}>
                        <p className={`font-extrabold ${o.annulation ? "line-through" : ""}`}>
                          <HeureLocale iso={o.debutIso} format="heure" /> · {duree(o.creneau.duree_min)}
                        </p>
                        <p className={o.annulation ? "line-through" : ""}>
                          <Link href={`/suivi/${c.id}`} className="font-bold hover:underline">{c.matiere}</Link>
                        </p>
                        <p className="text-gris">{prof ? "Famille" : "Avec"} {avec}</p>
                        <p className="text-xs font-bold uppercase tracking-wide text-gris">{o.creneau.mode === "en_ligne" ? "En ligne" : "À la maison"}</p>
                        {o.annulation ? (
                          <>
                            <p className="mt-1 font-bold text-rouge">Annulé : {o.annulation.raison}</p>
                            {o.annulation.par === user.id && !passe && (
                              <form action={retablirDate.bind(null, o.creneau.id, o.date)}>
                                <button className="text-xs underline">Rétablir</button>
                              </form>
                            )}
                          </>
                        ) : (
                          <>
                            {bientot && prof && (
                              <form action={ouvrirClasse.bind(null, c.id)} className="mt-2">
                                <button className="bouton w-full !px-2 !py-1.5 text-sm">Ouvrir la classe</button>
                              </form>
                            )}
                            {bientot && !prof && (
                              <Link href={`/suivi/${c.id}`} className="bouton mt-2 w-full !px-2 !py-1.5 text-sm">Rejoindre</Link>
                            )}
                            {!passe && <AnnulerUneDate creneauId={o.creneau.id} date={o.date} />}
                          </>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
