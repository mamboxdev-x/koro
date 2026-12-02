import { CarteRepetiteur } from "@/components/CarteRepetiteur";
import { createClient } from "@/lib/supabase/server";
import { MATIERES, NIVEAUX } from "@/lib/seances";
import { COLONNES_FICHE, COMMUNES, type FicheRepetiteur } from "@/lib/repetiteurs";
import { moyenne, type Verification } from "@/lib/agence";
import Link from "next/link";

export const metadata = { title: "Trouver un répétiteur" };
export const dynamic = "force-dynamic";

type Filtres = { matiere?: string; niveau?: string; commune?: string; mode?: string };

export default async function Recherche({ searchParams }: { searchParams: Promise<Filtres> }) {
  const f = await searchParams;
  const matiere = (MATIERES as readonly string[]).includes(f.matiere ?? "") ? f.matiere! : "";
  const niveau = (NIVEAUX as readonly string[]).includes(f.niveau ?? "") ? f.niveau! : "";
  const commune = (COMMUNES as readonly string[]).includes(f.commune ?? "") ? f.commune! : "";
  const mode = f.mode === "domicile" || f.mode === "en_ligne" ? f.mode : "";

  const supabase = await createClient();
  // La RLS ne renvoie que les répétiteurs vérifiés dont le profil est publié.
  let q = supabase.from("profils_repetiteurs").select(COLONNES_FICHE).eq("publie", true);
  if (matiere) q = q.contains("matieres", [matiere]);
  if (niveau) q = q.contains("niveaux", [niveau]);
  if (commune) q = q.contains("communes", [commune]);
  if (mode === "domicile") q = q.eq("a_domicile", true);
  if (mode === "en_ligne") q = q.eq("en_ligne", true);
  const { data } = await q.order("mis_a_jour", { ascending: false }).limit(60);
  const resultats = (data ?? []) as unknown as FicheRepetiteur[];
  const filtre = matiere || niveau || commune || mode;
  const ids = resultats.map((r) => r.id);
  const [{ data: v }, { data: av }] = ids.length
    ? await Promise.all([
        supabase.from("verifications").select("id, identite, diplome, casier, references_ok, test_matiere").in("id", ids),
        supabase.from("avis").select("repetiteur_id, note").in("repetiteur_id", ids),
      ])
    : [{ data: [] }, { data: [] }];
  const nbVerif = new Map(((v ?? []) as Verification[]).map((x) => [x.id, [x.identite, x.diplome, x.casier, x.references_ok, x.test_matiere].filter(Boolean).length]));
  const notes = new Map<string, number[]>();
  ((av ?? []) as { repetiteur_id: string; note: number }[]).forEach((a) => notes.set(a.repetiteur_id, [...(notes.get(a.repetiteur_id) ?? []), a.note]));

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-4xl md:text-5xl">Trouver un répétiteur</h1>
      <p className="mt-2 max-w-2xl text-lg text-gris">
        Tous les répétiteurs affichés ont été vérifiés par l&apos;équipe Kôrô. Choisis la matière et ta commune, puis envoie une demande.
      </p>
      <p className="mt-3 text-gris">
        Pas le temps de chercher ? <Link href="/besoin" className="lien">Décrivez votre besoin</Link> : on vous propose 3 répétiteurs.
      </p>

      <form className="mt-8 grid gap-3 rounded-xl border-2 border-ligne bg-white p-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto]">
        <select name="matiere" defaultValue={matiere} aria-label="Matière" className="champ">
          <option value="">Toutes les matières</option>
          {MATIERES.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <select name="niveau" defaultValue={niveau} aria-label="Niveau" className="champ">
          <option value="">Tous les niveaux</option>
          {NIVEAUX.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <select name="commune" defaultValue={commune} aria-label="Commune" className="champ">
          <option value="">Toutes les communes</option>
          {COMMUNES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select name="mode" defaultValue={mode} aria-label="Mode de cours" className="champ">
          <option value="">À domicile ou en ligne</option>
          <option value="domicile">À domicile</option>
          <option value="en_ligne">En ligne</option>
        </select>
        <button className="bouton">Rechercher</button>
      </form>

      <p className="mt-8 text-sm font-bold text-gris">
        {resultats.length === 0 ? "" : `${resultats.length} répétiteur${resultats.length > 1 ? "s" : ""}`}
      </p>
      {resultats.length === 0 ? (
        <div className="mt-2 rounded-xl border-2 border-dashed border-ligne p-8">
          <p className="text-lg font-bold">{filtre ? "Personne ne correspond encore à cette recherche." : "Les premiers répétiteurs arrivent."}</p>
          <p className="mt-1 text-gris">
            {filtre ? "Essaie une commune voisine, ou le cours en ligne." : "Kôrô vient d'ouvrir : les profils apparaissent ici dès qu'ils sont vérifiés."}
          </p>
        </div>
      ) : (
        <div className="mt-2 grid gap-4 md:grid-cols-2">
          {resultats.map((r) => (
            <CarteRepetiteur key={r.id} r={r} verifs={nbVerif.get(r.id) ?? 0} note={moyenne(notes.get(r.id) ?? [])} nbAvis={notes.get(r.id)?.length ?? 0} />
          ))}
        </div>
      )}
    </div>
  );
}
