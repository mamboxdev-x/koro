import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Besoins from "@/components/admin/Besoins";
import Comptes from "@/components/admin/Comptes";
import Statistiques from "@/components/admin/Statistiques";
import VerificationRepetiteurs from "@/components/admin/VerificationRepetiteurs";
import { sessionObligatoire } from "@/lib/session";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const ONGLETS = [
  { id: "statistiques", label: "Statistiques" },
  { id: "besoins", label: "Familles à servir" },
  { id: "comptes", label: "Tous les comptes" },
  { id: "repetiteurs", label: "Vérifier les répétiteurs" },
] as const;

type Params = { onglet?: string; role?: string; q?: string };

export default async function Admin({ searchParams }: { searchParams: Promise<Params> }) {
  const { supabase, profil } = await sessionObligatoire("/admin");
  if (profil.role !== "admin") redirect("/tableau-de-bord");
  const p = await searchParams;
  const onglet = ONGLETS.some((o) => o.id === p.onglet) ? p.onglet! : "statistiques";

  const { count: aVerifier } = await supabase
    .from("profils")
    .select("id", { count: "exact", head: true })
    .eq("role", "repetiteur")
    .eq("verifie", false);
  const { count: aServir } = await supabase.from("besoins").select("id", { count: "exact", head: true }).eq("statut", "nouveau");

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-4xl">Administration</h1>
      <nav aria-label="Rubriques de l’administration" className="mt-6 flex flex-wrap gap-2 border-b-2 border-ligne">
        {ONGLETS.map((o) => (
          <Link
            key={o.id}
            href={`/admin?onglet=${o.id}`}
            aria-current={o.id === onglet ? "page" : undefined}
            className={`-mb-0.5 border-b-[3px] px-3 py-2 font-bold ${o.id === onglet ? "border-bic text-bic" : "border-transparent text-gris hover:text-encre"}`}
          >
            {o.label}
            {o.id === "besoins" && (aServir ?? 0) > 0 && <span className="ml-2 rounded-full bg-rouge px-2 py-0.5 text-xs text-white">{aServir}</span>}
            {o.id === "repetiteurs" && (aVerifier ?? 0) > 0 && (
              <span className="ml-2 rounded-full bg-bic px-2 py-0.5 text-xs text-white">{aVerifier}</span>
            )}
          </Link>
        ))}
      </nav>
      <div className="mt-8">
        {onglet === "statistiques" && <Statistiques supabase={supabase} />}
        {onglet === "besoins" && <Besoins supabase={supabase} />}
        {onglet === "comptes" && <Comptes supabase={supabase} role={p.role ?? ""} q={p.q ?? ""} />}
        {onglet === "repetiteurs" && <VerificationRepetiteurs supabase={supabase} />}
      </div>
    </div>
  );
}
