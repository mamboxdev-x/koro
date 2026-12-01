import Link from "next/link";

export default function Introuvable() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-4xl font-extrabold">Page introuvable.</h1>
      <p className="mt-3 text-gris">Le lien est peut-être incomplet, ou la séance n&apos;est pas accessible avec ton compte.</p>
      <Link href="/" className="bouton mt-6">Retour à l&apos;accueil</Link>
    </div>
  );
}
