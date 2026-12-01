import Link from "next/link";
import { redirect } from "next/navigation";
import { FormulaireInscription } from "@/components/Formulaires";
import { session } from "@/lib/session";

export const metadata = { title: "Créer un compte" };

export default async function Inscription({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  if (await session()) redirect("/tableau-de-bord");
  const { role } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-4xl font-extrabold">Bienvenue sur Kôrô.</h1>
      <div className="mt-8">
        <FormulaireInscription roleInitial={role} />
      </div>
      <p className="mt-6 text-sm text-gris">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-bold text-ardoise underline">
          Connecte-toi
        </Link>
      </p>
    </div>
  );
}
