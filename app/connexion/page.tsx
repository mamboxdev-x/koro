import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormulaireConnexion } from "@/components/Formulaires";
import { session } from "@/lib/session";
import { safeNext } from "@/lib/securite";

export const metadata: Metadata = { title: "Se connecter", robots: { index: false, follow: false } };

type Params = { next?: string; confirme?: string; erreur?: string };

export default async function Connexion({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const next = safeNext(p.next, "/tableau-de-bord");
  if (await session()) redirect(next);
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-4xl font-extrabold">Content de te revoir.</h1>
      {p.confirme && (
        <p role="status" className="mt-6 rounded-lg bg-bic/10 px-3 py-2 text-sm font-bold text-bic">
          Ton adresse e-mail est confirmée. Connecte-toi avec ton mot de passe.
        </p>
      )}
      {p.erreur === "lien" && (
        <p role="alert" className="mt-6 rounded-lg bg-rouge/10 px-3 py-2 text-sm font-bold text-rouge">
          Ce lien a expiré ou a déjà servi. Connecte-toi, ou redemande un lien.
        </p>
      )}
      <div className="mt-8">
        <FormulaireConnexion next={next} />
      </div>
      <p className="mt-6 text-sm text-gris">
        Pas encore de compte ?{" "}
        <Link href={`/inscription${p.next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-bic underline">
          Crée-le en une minute
        </Link>
      </p>
    </div>
  );
}
