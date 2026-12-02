import Link from "next/link";
import type { createClient } from "@/lib/supabase/server";
import { LIBELLES_ROLE, type Role } from "@/lib/session";

type Compte = {
  id: string;
  nom: string;
  role: Role;
  verifie: boolean;
  email: string;
  confirme: boolean;
  cree_le: string;
  derniere_connexion: string | null;
};

const ROLES: (Role | "")[] = ["", "eleve", "parent", "repetiteur", "admin"];

const date = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Abidjan" }).format(new Date(iso)) : "jamais";

export default async function Comptes({
  supabase,
  role,
  q,
}: {
  supabase: Awaited<ReturnType<typeof createClient>>;
  role: string;
  q: string;
}) {
  const { data, error } = await supabase.rpc("admin_utilisateurs");
  if (error) return <p className="text-rouge">Liste indisponible pour le moment.</p>;
  const tous = (data ?? []) as Compte[];
  const recherche = q.trim().toLowerCase();
  const comptes = tous.filter(
    (c) => (!role || c.role === role) && (!recherche || c.nom.toLowerCase().includes(recherche) || c.email.toLowerCase().includes(recherche)),
  );

  return (
    <section>
      <form className="flex flex-wrap gap-2">
        <input type="hidden" name="onglet" value="comptes" />
        <input name="q" defaultValue={q} placeholder="Nom ou e-mail" aria-label="Rechercher un compte" className="champ max-w-xs" />
        <select name="role" defaultValue={role} aria-label="Rôle" className="champ max-w-[12rem]">
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r ? LIBELLES_ROLE[r] : "Tous les rôles"}
            </option>
          ))}
        </select>
        <button className="bouton">Filtrer</button>
      </form>

      <p className="mt-4 text-sm font-bold text-gris">
        {comptes.length} compte{comptes.length > 1 ? "s" : ""}
        {comptes.length !== tous.length ? ` sur ${tous.length}` : ""}
      </p>

      <div className="mt-2 overflow-x-auto rounded-xl border-2 border-ligne bg-white">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b-2 border-ligne text-gris">
            <tr>
              <th className="px-4 py-3 font-bold">Nom</th>
              <th className="px-4 py-3 font-bold">E-mail</th>
              <th className="px-4 py-3 font-bold">Rôle</th>
              <th className="px-4 py-3 font-bold">Inscrit le</th>
              <th className="px-4 py-3 font-bold">Dernière connexion</th>
            </tr>
          </thead>
          <tbody>
            {comptes.map((c) => (
              <tr key={c.id} className="border-t border-ligne">
                <td className="px-4 py-3 font-bold">
                  {c.role === "repetiteur" && c.verifie ? (
                    <Link href={`/repetiteurs/${c.id}`} className="text-bic underline">{c.nom}</Link>
                  ) : (
                    c.nom
                  )}
                </td>
                <td className="px-4 py-3">
                  {c.email}
                  {!c.confirme && <span className="ml-2 rounded bg-rouge/10 px-1.5 text-xs font-bold text-rouge">non confirmé</span>}
                </td>
                <td className="px-4 py-3">
                  {LIBELLES_ROLE[c.role]}
                  {c.role === "repetiteur" && (
                    <span className={`ml-2 rounded px-1.5 text-xs font-bold ${c.verifie ? "bg-bic/10 text-bic" : "bg-ligne text-encre"}`}>
                      {c.verifie ? "vérifié" : "à vérifier"}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">{date(c.cree_le)}</td>
                <td className="px-4 py-3">{date(c.derniere_connexion)}</td>
              </tr>
            ))}
            {comptes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-gris">Aucun compte ne correspond.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
