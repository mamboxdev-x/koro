import Link from "next/link";
import BesoinsFamille from "@/components/BesoinsFamille";
import ProchainsCours from "@/components/ProchainsCours";
import { CarteSeance } from "@/components/CarteSeance";
import { FormulaireCode, FormulaireSeance } from "@/components/Formulaires";
import { annulerDemande, repondreDemande } from "@/lib/actions-repetiteurs";
import { sessionObligatoire } from "@/lib/session";
import type { Seance } from "@/lib/seances";
import { MODES, type Mode } from "@/lib/repetiteurs";

export const metadata = { title: "Mon espace" };
export const dynamic = "force-dynamic";

const COLONNES = "id, repetiteur_id, titre, matiere, niveau, debut, duree_min, code, statut";

type Demande = {
  id: string;
  famille_id: string;
  repetiteur_id: string;
  matiere: string;
  niveau: string;
  mode: Mode;
  commune: string | null;
  message: string;
  telephone: string;
  statut: "envoyee" | "acceptee" | "refusee" | "annulee";
  cree_le: string;
  famille?: { nom: string } | null;
  repetiteur?: { nom: string } | null;
};

const STATUTS: Record<Demande["statut"], string> = {
  envoyee: "En attente de réponse",
  acceptee: "Acceptée",
  refusee: "Refusée",
  annulee: "Annulée",
};

// Résumé de l'administration, en tête de l'espace de l'admin.
async function PanneauAdmin() {
  const { supabase } = await sessionObligatoire();
  const [aVerifier, repetiteurs, familles, demandes, besoins] = await Promise.all([
    supabase.from("profils").select("id", { count: "exact", head: true }).eq("role", "repetiteur").eq("verifie", false),
    supabase.from("profils").select("id", { count: "exact", head: true }).eq("role", "repetiteur"),
    supabase.from("profils").select("id", { count: "exact", head: true }).in("role", ["eleve", "parent"]),
    supabase.from("demandes").select("id", { count: "exact", head: true }),
    supabase.from("besoins").select("id", { count: "exact", head: true }).eq("statut", "nouveau"),
  ]);
  const aTraiter = besoins.count ?? 0;
  const chiffres = [
    { n: repetiteurs.count ?? 0, l: "répétiteurs inscrits" },
    { n: familles.count ?? 0, l: "élèves et parents" },
    { n: demandes.count ?? 0, l: "demandes de cours" },
  ];
  const attente = aVerifier.count ?? 0;
  return (
    <section className="mt-6 rounded-xl border-2 border-bic bg-white p-6">
      <h2 className="text-2xl">Administration</h2>
      <p className="mt-1 text-lg font-bold">
        {aTraiter === 0 ? "Aucune famille n'attend de proposition." : `${aTraiter} famille${aTraiter > 1 ? "s attendent" : " attend"} vos propositions de répétiteurs.`}
      </p>
      <p className="mt-1 text-lg">
        {attente === 0 ? "Aucun répétiteur en attente de vérification." : `${attente} répétiteur${attente > 1 ? "s" : ""} en attente de vérification.`}
      </p>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-gris">
        {chiffres.map((c) => (
          <div key={c.l}>
            <dt className="sr-only">{c.l}</dt>
            <dd>
              <span className="text-2xl font-extrabold text-encre">{c.n}</span> {c.l}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        {aTraiter > 0 && <Link href="/admin?onglet=besoins" className="bouton">Proposer des répétiteurs</Link>}
        <Link href={attente > 0 ? "/admin?onglet=repetiteurs" : "/admin"} className={aTraiter > 0 ? "bouton bouton-clair" : "bouton"}>
          {attente > 0 ? "Vérifier les répétiteurs" : "Voir les statistiques et les comptes"}
        </Link>
      </div>
    </section>
  );
}

const dateCourte = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "Africa/Abidjan" }).format(new Date(iso));

export default async function TableauDeBord({ searchParams }: { searchParams: Promise<{ mdp?: string; besoin?: string }> }) {
  const { mdp, besoin } = await searchParams;
  const { supabase, user, profil } = await sessionObligatoire();
  const estRepetiteur = profil.role === "repetiteur";
  const estFamille = profil.role === "eleve" || profil.role === "parent";
  const ilYaDeuxHeures = new Date(Date.now() - 2 * 3600_000).toISOString();

  const [seancesRes, demandesRes, profilRes] = await Promise.all([
    estRepetiteur
      ? supabase.from("seances").select(COLONNES).eq("repetiteur_id", user.id).gte("debut", ilYaDeuxHeures).order("debut")
      : profil.role === "eleve"
        ? supabase.from("seances").select(COLONNES).gte("debut", ilYaDeuxHeures).order("debut")
        : Promise.resolve({ data: [] }),
    estRepetiteur
      ? supabase.from("demandes").select("*, famille:profils!demandes_famille_id_fkey(nom)").eq("repetiteur_id", user.id).order("cree_le", { ascending: false }).limit(50)
      : estFamille
        ? supabase.from("demandes").select("*, repetiteur:profils!demandes_repetiteur_id_fkey(nom)").eq("famille_id", user.id).order("cree_le", { ascending: false }).limit(50)
        : Promise.resolve({ data: [] }),
    estRepetiteur ? supabase.from("profils_repetiteurs").select("publie").eq("id", user.id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const seances = (seancesRes.data ?? []) as Seance[];
  const demandes = (demandesRes.data ?? []) as Demande[];

  // Téléphones des répétiteurs qui ont accepté (la RLS ne les montre qu'à ces familles).
  const acceptees = demandes.filter((d) => d.statut === "acceptee").map((d) => d.repetiteur_id);
  const telephones = new Map<string, string>();
  if (estFamille && acceptees.length) {
    const { data } = await supabase.from("contacts_repetiteurs").select("id, telephone").in("id", acceptees);
    (data ?? []).forEach((c: { id: string; telephone: string }) => telephones.set(c.id, c.telephone));
  }
  const enAttente = demandes.filter((d) => d.statut === "envoyee").length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-4xl font-extrabold">Salut, {profil.nom.split(" ")[0]}.</h1>
      {mdp && <p role="status" className="mt-4 rounded-lg bg-bic/10 px-3 py-2 text-sm font-bold text-bic">Ton nouveau mot de passe est enregistré.</p>}

      {besoin && (
        <p role="status" className="mt-4 rounded-lg bg-bic/10 px-3 py-2 font-bold text-bic">
          Demande envoyée. L&apos;équipe Kôrô vous propose jusqu&apos;à 3 répétiteurs vérifiés sous 48 heures.
        </p>
      )}
      {profil.role === "admin" && <PanneauAdmin />}

      {estRepetiteur && !profilRes.data?.publie && (
        <div className="mt-6 rounded-xl border-2 border-bic bg-bic/5 p-5">
          <p className="text-lg font-bold">Les familles ne te voient pas encore.</p>
          <p className="mt-1 text-gris">Complète ton profil (matières, communes, présentation) et rends-le visible. L&apos;équipe le vérifie ensuite.</p>
          <Link href="/profil" className="bouton mt-4">Compléter mon profil</Link>
        </div>
      )}
      {estRepetiteur && profilRes.data?.publie && (
        <p className="mt-3 text-gris">
          {profil.verifie ? "Ton profil est visible dans la recherche." : "Ton profil est en cours de vérification."}{" "}
          <Link href="/profil" className="lien">Modifier mon profil</Link>
        </p>
      )}

      {estFamille && (
        <div className="mt-6 rounded-xl border-2 border-bic bg-white p-5">
          <p className="text-lg font-bold">Besoin d&apos;un répétiteur ?</p>
          <p className="mt-1 text-gris">Décrivez le besoin : on vous propose 3 répétiteurs vérifiés. Ou cherchez vous-même.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/besoin" className="bouton">Décrire mon besoin</Link>
            <Link href="/repetiteurs" className="bouton bouton-clair">Chercher moi-même</Link>
          </div>
        </div>
      )}
      {(estFamille || estRepetiteur) && <ProchainsCours supabase={supabase} userId={user.id} />}
      {estFamille && <BesoinsFamille supabase={supabase} userId={user.id} />}

      {(estRepetiteur || estFamille) && (
        <section className="mt-10">
          <h2 className="text-2xl">
            {estRepetiteur ? "Demandes reçues" : "Mes répétiteurs"}
            {enAttente > 0 && <span className="ml-2 rounded-full bg-bic px-2.5 py-0.5 align-middle text-sm text-white">{enAttente}</span>}
          </h2>
          {demandes.length === 0 ? (
            <p className="mt-3 rounded-xl border-2 border-dashed border-ligne p-6 text-gris">
              {estRepetiteur
                ? "Aucune demande pour l'instant. Un profil complet et une bonne présentation attirent les familles."
                : "Tu n'as encore contacté personne. Cherche un répétiteur et envoie-lui une demande."}
            </p>
          ) : (
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {demandes.map((d) => (
                <article key={d.id} className="rounded-xl border-2 border-ligne bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-lg font-extrabold">{estRepetiteur ? d.famille?.nom ?? "Famille" : d.repetiteur?.nom ?? "Répétiteur"}</p>
                    <span className={`rounded px-2 py-0.5 text-sm font-bold ${d.statut === "acceptee" ? "bg-bic/10 text-bic" : d.statut === "envoyee" ? "bg-ligne text-encre" : "bg-rouge/10 text-rouge"}`}>
                      {STATUTS[d.statut]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gris">
                    {d.matiere}, {d.niveau}. {MODES[d.mode]}
                    {d.commune ? ` à ${d.commune}` : ""}. Envoyée le {dateCourte(d.cree_le)}.
                  </p>
                  <p className="mt-3 whitespace-pre-line">{d.message}</p>

                  {estRepetiteur && (d.statut === "envoyee" || d.statut === "acceptee") && (
                    <p className="mt-3 text-sm">
                      Téléphone : <a href={`tel:${d.telephone.replace(/\s/g, "")}`} className="font-bold text-bic">{d.telephone}</a>
                    </p>
                  )}
                  {estFamille && d.statut === "acceptee" && (
                    <p className="mt-3 text-sm">
                      {telephones.get(d.repetiteur_id) ? (
                        <>
                          Appelle ton répétiteur pour fixer les cours :{" "}
                          <a href={`tel:${telephones.get(d.repetiteur_id)!.replace(/\s/g, "")}`} className="font-bold text-bic">
                            {telephones.get(d.repetiteur_id)}
                          </a>
                        </>
                      ) : (
                        "Ton répétiteur va t'appeler."
                      )}
                    </p>
                  )}

                  {d.statut === "acceptee" && (
                    <Link href={`/suivi/${d.id}`} className="bouton mt-4 !py-2">
                      {estRepetiteur ? "Fiches de cours et progrès" : "Voir les progrès"}
                    </Link>
                  )}
                  {estRepetiteur && d.statut === "envoyee" && (
                    <div className="mt-4 flex gap-3">
                      <form action={repondreDemande.bind(null, d.id, true)}>
                        <button className="bouton !py-2">Accepter</button>
                      </form>
                      <form action={repondreDemande.bind(null, d.id, false)}>
                        <button className="bouton bouton-clair !py-2">Refuser</button>
                      </form>
                    </div>
                  )}
                  {estFamille && d.statut === "envoyee" && (
                    <form action={annulerDemande.bind(null, d.id)} className="mt-3">
                      <button className="text-sm font-bold text-rouge underline">Annuler la demande</button>
                    </form>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {(estRepetiteur || profil.role === "eleve") && (
        <div className="mt-14 grid gap-10 md:grid-cols-[1fr_1.1fr]">
          <section>
            <h2 className="text-2xl">{estRepetiteur ? "Programmer un cours en ligne" : "Rejoindre un cours en ligne"}</h2>
            <p className="mb-4 mt-1 text-gris">
              {estRepetiteur
                ? "Pour les familles qui ont choisi le cours en ligne. Tu reçois un code à leur envoyer."
                : "Entre le code que ton répétiteur t'a envoyé."}
            </p>
            {estRepetiteur ? <FormulaireSeance /> : <FormulaireCode />}
          </section>
          <section>
            <h2 className="text-2xl">Cours en ligne à venir</h2>
            {seances.length === 0 ? (
              <p className="mt-3 rounded-xl border-2 border-dashed border-ligne p-6 text-gris">Aucun cours en ligne prévu.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {seances.map((s) => (
                  <CarteSeance key={s.id} s={s} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
