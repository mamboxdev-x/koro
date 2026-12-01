import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormulaireInscription } from "@/components/Formulaires";
import { session } from "@/lib/session";
import { safeNext } from "@/lib/securite";

export const metadata: Metadata = {
  title: "Créer un compte",
  description: "Crée ton compte Kôrô : élève, parent ou répétiteur.",
  alternates: { canonical: "/inscription" },
};

export default async function Inscription({ searchParams }: { searchParams: Promise<{ role?: string; next?: string }> }) {
  const { role, next } = await searchParams;
  const suite = safeNext(next, "/tableau-de-bord");
  if (await session()) redirect(suite);
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-4xl font-extrabold">Bienvenue sur Kôrô.</h1>
      <div className="mt-8">
        <FormulaireInscription roleInitial={role} next={suite} />
      </div>
      <p className="mt-6 text-sm text-gris">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-bold text-bic underline">
          Connecte-toi
        </Link>
      </p>
    </div>
  );
}
