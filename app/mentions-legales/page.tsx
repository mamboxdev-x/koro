import type { Metadata } from "next";
import Link from "next/link";
import PageLegale, { CONTACT, EDITEUR } from "@/components/PageLegale";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur, hébergement et propriété intellectuelle du site Kôrô.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegales() {
  return (
    <PageLegale titre="Mentions légales" chemin="/mentions-legales">
      <h2>Éditeur du site</h2>
      <p>
        Le site <strong>Kôrô</strong> (« le Site ») est édité par <strong>{EDITEUR}</strong>, personne physique, Abidjan,
        Côte d’Ivoire.
      </p>
      <ul>
        <li>
          E-mail : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
        </li>
        <li>Téléphone : +225 07 59 83 33 25</li>
      </ul>

      <h2>Directeur de la publication</h2>
      <p>{EDITEUR}, joignable à l’adresse e-mail ci-dessus.</p>

      <h2>Hébergement</h2>
      <p>
        Le site est hébergé par Vercel Inc. (États-Unis). Les données sont stockées par Supabase (Union européenne). Les
        cours en ligne passent par LiveKit (États-Unis).
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Le nom Kôrô, l’interface, les textes et le code du Site sont protégés. Toute reproduction sans autorisation est
        interdite.
      </p>
      <p>
        Les contenus publiés par les utilisateurs (présentation des répétiteurs, demandes de cours, messages) restent leur
        propriété. En les publiant, l’utilisateur accorde au Site une licence gratuite et non exclusive pour les afficher
        sur le Site.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Le traitement de vos données est décrit dans la <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>Signaler un problème</h2>
      <p>
        Une faille de sécurité, un contenu choquant, un comportement inquiétant d’un répétiteur ? Écrivez à{" "}
        <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>
    </PageLegale>
  );
}
