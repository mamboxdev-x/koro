import type { createClient } from "@/lib/supabase/server";

type Stats = {
  roles: Record<string, number>;
  repetiteurs_verifies: number;
  profils_publies: number;
  demandes: Record<string, number>;
  seances: number;
  participants_seances: number;
  inscriptions_jour: { jour: string; n: number }[];
  matieres: { nom: string; n: number }[];
  communes: { nom: string; n: number }[];
  communes_demandes: { nom: string; n: number }[];
};

// Couleur des barres : bleu validé (bande de luminosité et contraste) sur fond blanc.
const BARRE = "#2a55c4";

const jourCourt = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

function Chiffre({ n, l, detail }: { n: number; l: string; detail?: string }) {
  return (
    <div className="rounded-xl border-2 border-ligne bg-white p-4">
      <p className="text-3xl font-extrabold">{n}</p>
      <p className="font-bold">{l}</p>
      {detail && <p className="text-sm text-gris">{detail}</p>}
    </div>
  );
}

/** Inscriptions des 30 derniers jours : une barre par jour, survol = jour et nombre. */
function Inscriptions({ jours }: { jours: Stats["inscriptions_jour"] }) {
  const max = Math.max(1, ...jours.map((j) => j.n));
  const total = jours.reduce((s, j) => s + j.n, 0);
  const L = 720;
  const H = 180;
  const pas = L / jours.length;
  const largeur = Math.max(4, pas - 2);
  const echelle = (n: number) => (n / max) * (H - 24);
  return (
    <figure className="rounded-xl border-2 border-ligne bg-white p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-lg font-bold">Inscriptions, 30 derniers jours</span>
        <span className="text-gris">{total} au total</span>
      </figcaption>
      <p className="mt-1 text-right text-sm text-gris">jusqu’à {max} par jour</p>
      <svg viewBox={`0 0 ${L} ${H + 2}`} className="mt-2 w-full" role="img" aria-label={`Inscriptions par jour, ${total} sur 30 jours`}>
        <line x1="0" x2={L} y1={H} y2={H} stroke="#cddbf0" strokeWidth="1" />
        {jours.map((j, i) => {
          const h = echelle(j.n);
          const x = i * pas + 1;
          return (
            <g key={j.jour}>
              {/* zone de survol plus grande que la barre */}
              <rect x={i * pas} y={0} width={pas} height={H} fill="transparent">
                <title>{`${jourCourt(j.jour)} : ${j.n} inscription${j.n > 1 ? "s" : ""}`}</title>
              </rect>
              {j.n > 0 && (
                <path
                  d={`M${x} ${H} V${H - h + Math.min(4, h)} Q${x} ${H - h} ${x + Math.min(4, largeur / 2)} ${H - h} H${x + largeur - Math.min(4, largeur / 2)} Q${x + largeur} ${H - h} ${x + largeur} ${H - h + Math.min(4, h)} V${H} Z`}
                  fill={BARRE}
                  pointerEvents="none"
                />
              )}
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between text-sm text-gris">
        <span>{jourCourt(jours[0].jour)}</span>
        <span>{jourCourt(jours[jours.length - 1].jour)}</span>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-gris">Voir le tableau</summary>
        <table className="mt-2 w-full text-left">
          <tbody>
            {jours.filter((j) => j.n > 0).map((j) => (
              <tr key={j.jour} className="border-t border-ligne">
                <td className="py-1">{jourCourt(j.jour)}</td>
                <td className="py-1 text-right font-bold">{j.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Classement horizontal (matières, communes) : barres d'une seule couleur, valeur au bout. */
function Classement({ titre, lignes, vide }: { titre: string; lignes: { nom: string; n: number }[]; vide: string }) {
  const max = Math.max(1, ...lignes.map((l) => l.n));
  return (
    <section className="rounded-xl border-2 border-ligne bg-white p-5">
      <h3 className="text-lg font-bold">{titre}</h3>
      {lignes.length === 0 ? (
        <p className="mt-2 text-gris">{vide}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {lignes.map((l) => (
            <li key={l.nom} className="grid grid-cols-[8.5rem_1fr_2rem] items-center gap-3 text-sm">
              <span className="truncate">{l.nom}</span>
              <span className="h-3 rounded-r" style={{ width: `${(l.n / max) * 100}%`, background: BARRE }} title={`${l.nom} : ${l.n}`} />
              <span className="text-right font-bold">{l.n}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function Statistiques({ supabase }: { supabase: Awaited<ReturnType<typeof createClient>> }) {
  const { data, error } = await supabase.rpc("admin_stats");
  if (error || !data) return <p className="text-rouge">Statistiques indisponibles pour le moment.</p>;
  const s = data as Stats;
  const r = (k: string) => s.roles[k] ?? 0;
  const d = (k: string) => s.demandes[k] ?? 0;
  const totalDemandes = Object.values(s.demandes).reduce((a, b) => a + b, 0);
  const comptes = Object.values(s.roles).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Chiffre n={comptes} l="comptes" detail={`${r("eleve")} élèves, ${r("parent")} parents`} />
        <Chiffre n={r("repetiteur")} l="répétiteurs" detail={`${s.repetiteurs_verifies} vérifiés, ${s.profils_publies} profils publiés`} />
        <Chiffre n={totalDemandes} l="demandes de cours" detail={`${d("envoyee")} en attente, ${d("acceptee")} acceptées, ${d("refusee")} refusées`} />
        <Chiffre n={s.seances} l="cours en ligne programmés" detail={`${s.participants_seances} participations d’élèves`} />
      </div>
      <Inscriptions jours={s.inscriptions_jour} />
      <div className="grid gap-4 md:grid-cols-3">
        <Classement titre="Matières proposées" lignes={s.matieres} vide="Aucun profil de répétiteur pour l’instant." />
        <Classement titre="Communes couvertes" lignes={s.communes} vide="Aucune commune renseignée." />
        <Classement titre="Communes des demandes" lignes={s.communes_demandes} vide="Aucune demande à domicile pour l’instant." />
      </div>
    </div>
  );
}
