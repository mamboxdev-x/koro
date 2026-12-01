import type { Metadata } from "next";
import Link from "next/link";
import { FormulaireOubli } from "@/components/Formulaires";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false, follow: false } };

export default function MotDePasseOublie() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-4xl font-extrabold">Mot de passe oublié</h1>
      <p className="mt-2 text-gris">Indique ton e-mail : tu recevras un lien pour en choisir un nouveau.</p>
      <div className="mt-8">
        <FormulaireOubli />
      </div>
      <p className="mt-6 text-sm">
        <Link href="/connexion" className="font-bold text-bic underline">Retour à la connexion</Link>
      </p>
    </div>
  );
}
