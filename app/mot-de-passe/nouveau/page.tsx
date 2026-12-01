import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormulaireNouveauMotDePasse } from "@/components/Formulaires";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function NouveauMotDePasse() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/mot-de-passe-oublie");
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-4xl font-extrabold">Choisis un nouveau mot de passe</h1>
      <p className="mt-2 text-gris">Pour le compte {user.email}.</p>
      <div className="mt-8">
        <FormulaireNouveauMotDePasse />
      </div>
    </div>
  );
}
