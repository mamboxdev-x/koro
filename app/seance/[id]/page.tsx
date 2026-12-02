import Link from "next/link";
import { HeureLocale } from "@/components/HeureLocale";
import { notFound } from "next/navigation";
import { annulerSeance } from "@/lib/actions";
import { sessionObligatoire } from "@/lib/session";
import { fenetreClasse, type Seance } from "@/lib/seances";

export const dynamic = "force-dynamic";

export default async function PageSeance({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, user } = await sessionObligatoire(`/seance/${id}`);

  const { data } = await supabase
    .from("seances")
    .select("id, repetiteur_id, titre, matiere, niveau, debut, duree_min, code, statut")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const s = data as Seance;
  const estProf = s.repetiteur_id === user.id;
  const f = fenetreClasse(s);

  const [{ data: prof }, { data: inscrits }] = await Promise.all([
    supabase.from("profils").select("nom, verifie").eq("id", s.repetiteur_id).maybeSingle(),
    estProf
      ? supabase.from("inscriptions_seance").select("eleve_id, profils(nom)").eq("seance_id", s.id)
      : Promise.resolve({ data: null }),
  ]);
  const eleves = (inscrits ?? []) as unknown as { eleve_id: string; profils: { nom: string } | null }[];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/tableau-de-bord" className="text-sm font-bold text-gris hover:underline">
        ← Mon espace
      </Link>
      <p className="mt-4 text-sm font-bold text-gris first-letter:uppercase">
        <HeureLocale iso={s.debut} />, {s.duree_min} min
      </p>
      <h1 className="text-4xl font-extrabold">{s.titre}</h1>
      <p className="mt-1 text-lg text-gris">
        {s.matiere}
        {s.niveau ? `, ${s.niveau}` : ""}
        {prof && !estProf ? `, avec ${prof.nom}` : ""}
      </p>

      {s.statut === "annulee" ? (
        <p className="mt-8 rounded-xl bg-rouge/10 p-5 font-bold text-rouge">Cette séance a été annulée.</p>
      ) : (
        <div className="mt-8 rounded-2xl bg-bic p-6 text-white">
          {f.etat === "ouverte" && (
            <>
              <p className="text-lg">La classe est ouverte.</p>
              <Link href={`/seance/${s.id}/classe`} className="bouton bouton-clair mt-4 text-lg">
                Entrer en classe
              </Link>
            </>
          )}
          {f.etat === "bientot" && (
            <p className="text-lg">
              La classe ouvrira 15 minutes avant le début, le{" "}
              <strong><HeureLocale iso={new Date(f.ouverture).toISOString()} /></strong>.
            </p>
          )}
          {f.etat === "terminee" && <p className="text-lg">Cette séance est terminée.</p>}
        </div>
      )}

      {estProf && (
        <section className="mt-10 grid gap-8 sm:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold">Code à donner aux élèves</h2>
            <p className="mt-2 text-5xl font-extrabold tracking-[0.2em]">{s.code}</p>
            <p className="mt-2 text-sm text-gris">Ils l&apos;entrent dans « Rejoindre une séance » depuis leur espace.</p>
          </div>
          <div>
            <h2 className="text-xl font-bold">Élèves inscrits ({eleves.length})</h2>
            {eleves.length === 0 ? (
              <p className="mt-2 text-gris">Personne pour l&apos;instant.</p>
            ) : (
              <ul className="mt-2 space-y-1">
                {eleves.map((e) => (
                  <li key={e.eleve_id}>{e.profils?.nom ?? "Élève"}</li>
                ))}
              </ul>
            )}
          </div>
          {s.statut === "prevue" && f.etat !== "terminee" && (
            <form action={annulerSeance.bind(null, s.id)}>
              <button className="text-sm font-bold text-rouge underline">Annuler la séance</button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
