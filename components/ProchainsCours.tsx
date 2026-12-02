import Link from "next/link";
import { HeureLocale } from "@/components/HeureLocale";
import { ajouterJours, aujourdhuiAbidjan, duree, occurrences, type Annulation, type Creneau } from "@/lib/emploi";
import type { createClient } from "@/lib/supabase/server";

type Cours = { id: string; matiere: string; famille_id: string; repetiteur_id: string; famille: { nom: string } | null; repetiteur: { nom: string } | null };

// Les 3 prochains cours de l'emploi du temps, en haut du tableau de bord.
export default async function ProchainsCours({ supabase, userId }: { supabase: Awaited<ReturnType<typeof createClient>>; userId: string }) {
  const { data } = await supabase
    .from("demandes")
    .select("id, matiere, famille_id, repetiteur_id, famille:profils!demandes_famille_id_fkey(nom), repetiteur:profils!demandes_repetiteur_id_fkey(nom)")
    .eq("statut", "acceptee")
    .or(`famille_id.eq.${userId},repetiteur_id.eq.${userId}`);
  const cours = (data ?? []) as unknown as Cours[];
  if (!cours.length) return null;
  const parId = new Map(cours.map((c) => [c.id, c]));
  const { data: cr } = await supabase.from("creneaux").select("*").in("demande_id", cours.map((c) => c.id));
  const creneaux = (cr ?? []) as Creneau[];
  const auj = aujourdhuiAbidjan();
  const { data: an } = creneaux.length
    ? await supabase.from("creneaux_annules").select("*").in("creneau_id", creneaux.map((c) => c.id)).gte("date_cours", auj)
    : { data: [] };
  const maintenant = new Date().toISOString();
  const prochains = occurrences(creneaux, (an ?? []) as Annulation[], auj, ajouterJours(auj, 14))
    .filter((o) => o.finIso > maintenant && !o.annulation)
    .slice(0, 3);

  return (
    <section className="mt-8 rounded-xl border-2 border-ligne bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl">Prochains cours</h2>
        <Link href="/emploi-du-temps" className="lien">Mon emploi du temps</Link>
      </div>
      {prochains.length === 0 ? (
        <p className="mt-2 text-gris">Aucun cours prévu dans les deux prochaines semaines.</p>
      ) : (
        <ul className="mt-3 divide-y divide-ligne">
          {prochains.map((o) => {
            const c = parId.get(o.creneau.demande_id)!;
            const prof = c.repetiteur_id === userId;
            return (
              <li key={o.creneau.id + o.date} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                <span>
                  <strong className="capitalize"><HeureLocale iso={o.debutIso} /></strong>
                  <span className="text-gris"> · {duree(o.creneau.duree_min)} · {o.creneau.mode === "en_ligne" ? "en ligne" : "à la maison"}</span>
                </span>
                <Link href={`/suivi/${c.id}`} className="font-bold hover:underline">
                  {c.matiere} · {prof ? c.famille?.nom : c.repetiteur?.nom}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
