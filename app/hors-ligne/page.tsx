import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pas de connexion", robots: { index: false, follow: false } };

export default function HorsLigne() {
  return (
    <div className="mx-auto max-w-md px-5 py-20 text-center">
      <h1 className="text-4xl font-extrabold">Pas de connexion</h1>
      <p className="mt-4 text-lg text-gris">
        Ton téléphone n’est plus connecté à Internet. Vérifie tes données mobiles ou le wifi, puis réessaie.
      </p>
    </div>
  );
}
