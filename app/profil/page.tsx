import { redirect } from "next/navigation";
import Link from "next/link";
import { FormulaireProfil } from "@/components/FormulairesRepetiteurs";
import { sessionObligatoire } from "@/lib/session";
import type { ProfilRepetiteur } from "@/lib/repetiteurs";

export const metadata = { title: "Mon profil de répétiteur" };
export const dynamic = "force-dynamic";

export default async function Profil() {
  const { supabase, user, profil } = await sessionObligatoire("/profil");
  if (profil.role !== "repetiteur") redirect("/tableau-de-bord");
  const [{ data: r }, { data: c }] = await Promise.all([
    supabase.from("profils_repetiteurs").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("contacts_repetiteurs").select("telephone").eq("id", user.id).maybeSingle(),
  ]);
  const p = r as ProfilRepetiteur | null;

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <Link href="/tableau-de-bord" className="text-sm font-bold text-gris hover:underline">← Mon espace</Link>
      <h1 className="mt-4 text-4xl">Mon profil de répétiteur</h1>
      <p className="mt-2 text-lg text-gris">
        {profil.verifie
          ? p?.publie
            ? "Ton profil est vérifié et visible dans la recherche."
            : "Ton profil est vérifié. Coche « Rendre mon profil visible » pour apparaître dans la recherche."
          : "L'équipe Kôrô vérifie chaque répétiteur avant qu'il apparaisse dans la recherche. Complète ton profil pour accélérer la vérification."}
      </p>
      {p?.publie && profil.verifie && (
        <Link href={`/repetiteurs/${user.id}`} className="lien mt-3 inline-block">Voir mon profil public</Link>
      )}
      <div className="mt-8">
        <FormulaireProfil profil={p} telephone={c?.telephone ?? ""} />
      </div>
    </div>
  );
}
