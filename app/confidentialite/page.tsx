import type { Metadata } from "next";
import PageLegale, { CONTACT, EDITEUR } from "@/components/PageLegale";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Quelles données Kôrô collecte, pourquoi, combien de temps, et comment exercer vos droits.",
  alternates: { canonical: "/confidentialite" },
};

export default function Confidentialite() {
  return (
    <PageLegale
      titre="Politique de confidentialité"
      chemin="/confidentialite"
      intro={
        <p>
          Cette page explique quelles données Kôrô collecte, pourquoi, combien de temps il les garde et comment exercer vos
          droits. Elle applique la loi ivoirienne n° 2013-450 du 19 juin 2013 relative à la protection des données à
          caractère personnel.
        </p>
      }
    >
      <h2>1. Responsable du traitement</h2>
      <p>
        {EDITEUR}, personne physique, Abidjan, Côte d’Ivoire. Contact : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
      </p>

      <h2>2. Données collectées</h2>
      <ul>
        <li>
          <strong>Compte</strong> : nom, adresse e-mail, rôle (élève, parent, répétiteur), mot de passe (stocké haché,
          jamais en clair).
        </li>
        <li>
          <strong>Profil de répétiteur</strong> : présentation, études, expérience, matières, niveaux, communes, tarif
          indicatif, et numéro de téléphone.
        </li>
        <li>
          <strong>Demandes de cours</strong> : matière, niveau, commune, message et numéro de téléphone de la famille.
        </li>
        <li>
          <strong>Cours en ligne</strong> : séances programmées et élèves inscrits. Le son, la vidéo et les messages
          écrits de la classe transitent en direct et <strong>ne sont pas enregistrés</strong>.
        </li>
        <li>
          <strong>Preuve de consentement</strong> : date d’acceptation et version des conditions d’utilisation.
        </li>
        <li>
          <strong>Sécurité</strong> : adresse IP et e-mail utilisés lors des tentatives de connexion, conservés sous forme
          hachée pendant 24 heures pour bloquer les attaques par essais répétés.
        </li>
      </ul>

      <h2>3. Qui voit quoi</h2>
      <ul>
        <li>Tout le monde : le nom, la présentation, les études, les matières, les communes et le tarif des répétiteurs vérifiés.</li>
        <li>Le répétiteur contacté : la demande et le numéro de la famille.</li>
        <li>La famille : le numéro du répétiteur, seulement s’il a accepté sa demande.</li>
        <li>L’équipe Kôrô : les profils, pour les vérifier et modérer.</li>
      </ul>

      <h2>4. Pourquoi</h2>
      <ul>
        <li>Créer votre compte, vous mettre en relation et faire fonctionner la classe en ligne : exécution du service.</li>
        <li>Vous envoyer les e-mails nécessaires (confirmation, mot de passe oublié).</li>
        <li>Protéger les comptes, et surtout les élèves, contre la fraude et les abus : intérêt légitime.</li>
      </ul>
      <p>Aucune donnée n’est vendue ni utilisée pour de la publicité.</p>

      <h2>5. Durée de conservation</h2>
      <ul>
        <li>Compte et profil : tant qu’ils sont actifs, puis supprimés sur simple demande.</li>
        <li>Demandes de cours : tant que le compte existe.</li>
        <li>Données de sécurité : 24 heures.</li>
      </ul>

      <h2>6. Prestataires et transferts</h2>
      <p>
        <strong>Vercel</strong> (hébergement, États-Unis), <strong>Supabase</strong> (base de données et authentification,
        Union européenne) et <strong>LiveKit</strong> (transport du son et de la vidéo des cours en ligne, États-Unis)
        traitent les données pour le compte de Kôrô uniquement. Ce transfert hors de Côte d’Ivoire est nécessaire au
        fonctionnement du service ; il peut être soumis à l’autorisation de l’ARTCI, conformément à la loi n° 2013-450.
      </p>
      <p>
        À l’inscription, la solidité du mot de passe est vérifiée auprès du service Have I Been Pwned : seuls les cinq
        premiers caractères d’une empreinte du mot de passe sont envoyés, jamais le mot de passe ni votre e-mail.
      </p>

      <h2>7. Cookies</h2>
      <p>
        Kôrô utilise uniquement les cookies nécessaires à la connexion. Aucun cookie publicitaire. La mesure d’audience de
        Vercel ne dépose aucun cookie et compte les visites de façon anonyme. Le choix du mode « économie de data » est
        gardé dans votre navigateur.
      </p>

      <h2>8. Mineurs</h2>
      <p>
        Les élèves de moins de 18 ans utilisent Kôrô avec l’accord d’un parent ou d’un tuteur, qui peut exercer leurs
        droits en leur nom.
      </p>

      <h2>9. Vos droits</h2>
      <p>
        Vous pouvez obtenir une copie de vos données, les corriger, vous opposer à un traitement ou demander la
        suppression de votre compte. Écrivez à <a href={`mailto:${CONTACT}`}>{CONTACT}</a> : réponse sous un mois. Vous
        pouvez aussi saisir l’Autorité de protection des données de Côte d’Ivoire (ARTCI).
      </p>

      <h2>10. Sécurité</h2>
      <p>
        Connexion chiffrée (HTTPS), mots de passe hachés, cookies de session inaccessibles aux scripts, limitation des
        tentatives de connexion, accès aux données restreint par des règles en base. Aucun système n’est infaillible ; en
        cas d’incident touchant vos données, vous serez prévenu.
      </p>
    </PageLegale>
  );
}
