import Link from "next/link";
import { redirect } from "next/navigation";
import { FormulaireConnexion } from "@/components/Formulaires";
import { session } from "@/lib/session";

export const metadata = { title: "Se connecter" };

export default async function Connexion() {
  if (await session()) redirect("/tableau-de-bord");
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-4xl font-extrabold">Content de te revoir.</h1>
      <div className="mt-8">
        <FormulaireConnexion />
      </div>
      <p className="mt-6 text-sm text-gris">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-bold text-ardoise underline">
          Crée-le en une minute
        </Link>
      </p>
    </div>
  );
}
