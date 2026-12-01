import type { Metadata } from "next";
import Link from "next/link";
import PageLegale, { CONTACT } from "@/components/PageLegale";

export const metadata: Metadata = {
  title: "Conditions d’utilisation",
  description: "Les règles d’utilisation de Kôrô pour les élèves, les parents et les répétiteurs.",
  alternates: { canonical: "/cgu" },
};

export default function Cgu() {
  return (
    <PageLegale
      titre="Conditions d’utilisation"
      chemin="/cgu"
      intro={
        <p>
          Kôrô met en relation des familles et des répétiteurs pour des cours à domicile ou en ligne. En créant un compte,
          vous acceptez les règles ci-dessous.
        </p>
      }
    >
      <h2>1. Votre compte</h2>
      <ul>
        <li>Vous donnez des informations exactes : nom, rôle (élève, parent ou répétiteur), e-mail.</li>
        <li>
          <strong>Élèves de moins de 18 ans</strong> : l’accord d’un parent ou d’un tuteur est nécessaire pour créer un
          compte et suivre des cours. Le parent peut aussi faire les démarches depuis son propre compte.
        </li>
        <li>Un seul compte par personne. Vous gardez votre mot de passe secret et répondez de ce qui est fait avec votre compte.</li>
      </ul>

      <h2>2. Les répétiteurs</h2>
      <ul>
        <li>Le répétiteur décrit honnêtement ses études, son expérience, ses matières et ses tarifs.</li>
        <li>
          L’équipe Kôrô vérifie chaque profil avant qu’il apparaisse dans la recherche. Cette vérification porte sur les
          informations fournies ; elle ne remplace pas votre propre jugement.
        </li>
        <li>Le répétiteur s’engage à un comportement respectueux et adapté à des élèves, souvent mineurs.</li>
      </ul>

      <h2>3. Les cours</h2>
      <ul>
        <li>
          Le prix, les horaires et le lieu des cours se décident directement entre la famille et le répétiteur. Kôrô
          n’encaisse aucun paiement pour le moment.
        </li>
        <li>
          Pour les cours à domicile avec un élève mineur, nous recommandons qu’un adulte de la famille soit présent dans le
          logement, au moins lors des premières séances.
        </li>
        <li>
          Les cours en ligne se déroulent dans la classe Kôrô. Ils ne sont pas enregistrés par Kôrô. Il est interdit de les
          enregistrer ou de les diffuser sans l’accord de tous les participants.
        </li>
      </ul>

      <h2>4. Ce qui est interdit</h2>
      <ul>
        <li>les propos ou images illégaux, haineux, violents, sexuels ou humiliants ;</li>
        <li>le harcèlement, les menaces, l’usurpation d’identité ;</li>
        <li>tout contact inapproprié avec un élève, en cours ou en dehors ;</li>
        <li>la publicité, le spam et les fausses informations dans un profil ou une demande.</li>
      </ul>

      <h2>5. Signalement et modération</h2>
      <p>
        Signalez tout comportement inquiétant à <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. L’éditeur peut retirer un
        profil, suspendre ou supprimer un compte qui enfreint ces règles, et transmettre aux autorités les faits graves.
      </p>

      <h2>6. Responsabilité</h2>
      <p>
        Kôrô met des personnes en relation. Il ne garantit ni les résultats scolaires, ni la qualité de chaque cours, ni
        les accords passés entre familles et répétiteurs.
      </p>

      <h2>7. Données personnelles</h2>
      <p>
        Voir la <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>8. Droit applicable</h2>
      <p>
        Ces conditions relèvent du droit ivoirien. En cas de litige, et à défaut d’accord amiable, les tribunaux d’Abidjan
        sont compétents.
      </p>

      <h2>9. Modifications</h2>
      <p>Ces conditions peuvent évoluer ; la version en vigueur est celle publiée sur cette page.</p>
    </PageLegale>
  );
}
