"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import ChampMotDePasse from "@/components/ChampMotDePasse";
import { connecter, creerSeance, demanderReinitialisation, inscrire, nouveauMotDePasse, rejoindreAvecCode, type Etat } from "@/lib/actions";
import { MATIERES, NIVEAUX } from "@/lib/seances";

function Message({ etat }: { etat: Etat }) {
  if (etat?.erreur)
    return (
      <p role="alert" className="rounded-lg bg-rouge/10 px-3 py-2 text-sm font-bold text-rouge">
        {etat.erreur}
      </p>
    );
  if (etat?.ok)
    return (
      <p role="status" className="rounded-lg bg-bic/10 px-3 py-2 text-sm font-bold text-bic">
        {etat.ok}
      </p>
    );
  return null;
}

function Champ({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold">{label}</span>
      {children}
    </label>
  );
}

const ROLES = [
  { v: "eleve", titre: "Élève", detail: "Je veux suivre des cours" },
  { v: "repetiteur", titre: "Répétiteur", detail: "Je donne des cours" },
  { v: "parent", titre: "Parent", detail: "Pour mon enfant" },
];

export function FormulaireInscription({ roleInitial, next }: { roleInitial?: string; next?: string }) {
  const [etat, action, enCours] = useActionState(inscrire, undefined);
  const [role, setRole] = useState(ROLES.some((r) => r.v === roleInitial) ? roleInitial! : "eleve");
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <fieldset>
        <legend className="mb-2 text-sm font-bold">Tu es…</legend>
        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <label
              key={r.v}
              className={`cursor-pointer rounded-xl border-2 p-3 text-center ${
                role === r.v ? "border-bic bg-bic text-white" : "border-ligne bg-white"
              }`}
            >
              <input type="radio" name="role" value={r.v} checked={role === r.v} onChange={() => setRole(r.v)} className="sr-only" />
              <span className="block font-bold">{r.titre}</span>
              <span className={`block text-xs ${role === r.v ? "text-ligne" : "text-gris"}`}>{r.detail}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Champ label="Nom et prénom">
        <input name="nom" required minLength={2} maxLength={80} autoComplete="name" className="champ" />
      </Champ>
      <Champ label="E-mail">
        <input name="email" type="email" required autoComplete="email" className="champ" />
      </Champ>
      <Champ label="Mot de passe (10 caractères minimum)">
        <ChampMotDePasse name="mot_de_passe" minLength={10} maxLength={72} autoComplete="new-password" className="champ" />
      </Champ>
      {role !== "parent" && (
        <p className="text-sm text-gris">
          Tu as moins de 18 ans ? Demande à un parent de lire les conditions avec toi : son accord est nécessaire.
        </p>
      )}
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="accepte_cgu" required className="mt-0.5 size-5 shrink-0 accent-bic" />
        <span>
          J&apos;accepte les{" "}
          <Link href="/cgu" target="_blank" className="font-bold text-bic underline">
            conditions d&apos;utilisation
          </Link>{" "}
          et la{" "}
          <Link href="/confidentialite" target="_blank" className="font-bold text-bic underline">
            politique de confidentialité
          </Link>
          .
        </span>
      </label>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton w-full">
        {enCours ? "Création…" : "Créer mon compte"}
      </button>
    </form>
  );
}

export function FormulaireConnexion({ next }: { next?: string }) {
  const [etat, action, enCours] = useActionState(connecter, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Champ label="E-mail">
        <input name="email" type="email" required autoComplete="email" className="champ" />
      </Champ>
      <Champ label="Mot de passe">
        <ChampMotDePasse name="mot_de_passe" autoComplete="current-password" className="champ" />
      </Champ>
      <p className="text-right text-sm">
        <Link href="/mot-de-passe-oublie" className="font-bold text-bic underline">
          Mot de passe oublié ?
        </Link>
      </p>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton w-full">
        {enCours ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}

export function FormulaireSeance() {
  const [etat, action, enCours] = useActionState(creerSeance, undefined);
  return (
    <form action={action} className="space-y-4">
      <Champ label="Titre de la séance">
        <input name="titre" required minLength={3} maxLength={120} placeholder="Ex. : Résumé de texte, méthode et exercice" className="champ" />
      </Champ>
      <div className="grid gap-4 sm:grid-cols-2">
        <Champ label="Matière">
          <select name="matiere" required className="champ" defaultValue="">
            <option value="" disabled>
              Choisir…
            </option>
            {MATIERES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Champ>
        <Champ label="Niveau">
          <select name="niveau" className="champ" defaultValue="">
            <option value="">Tous niveaux</option>
            {NIVEAUX.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </Champ>
        <Champ label="Début (à l'heure de ton téléphone)">
          <input name="debut" type="datetime-local" required className="champ" />
          <DecalageHoraire />
        </Champ>
        <Champ label="Durée">
          <select name="duree_min" className="champ" defaultValue="60">
            <option value="30">30 min</option>
            <option value="45">45 min</option>
            <option value="60">1 h</option>
            <option value="90">1 h 30</option>
            <option value="120">2 h</option>
          </select>
        </Champ>
      </div>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton">
        {enCours ? "Création…" : "Programmer la séance"}
      </button>
    </form>
  );
}

export function FormulaireCode() {
  const [etat, action, enCours] = useActionState(rejoindreAvecCode, undefined);
  return (
    <form action={action} className="space-y-3">
      <div className="flex gap-2">
        <input
          name="code"
          required
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="K7QPXM"
          aria-label="Code de la séance"
          className="champ text-xl font-bold uppercase tracking-[0.2em]"
        />
        <button disabled={enCours} className="bouton shrink-0">
          {enCours ? "…" : "Rejoindre"}
        </button>
      </div>
      <Message etat={etat} />
    </form>
  );
}

export function FormulaireOubli() {
  const [etat, action, enCours] = useActionState(demanderReinitialisation, undefined);
  if (etat?.ok)
    return (
      <div role="status" className="rounded-xl border-2 border-bic bg-bic/5 p-5">
        <p className="font-bold">Regarde ta boîte mail</p>
        <p className="mt-1 text-sm">{etat.ok}</p>
        <p className="mt-3 text-sm text-gris">Ouvre le lien dans ce même navigateur. Il est valable une heure.</p>
      </div>
    );
  return (
    <form action={action} className="space-y-4">
      <Champ label="Adresse e-mail du compte">
        <input name="email" type="email" required autoComplete="email" className="champ" />
      </Champ>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton w-full">
        {enCours ? "Envoi…" : "Recevoir un lien"}
      </button>
    </form>
  );
}

export function FormulaireNouveauMotDePasse() {
  const [etat, action, enCours] = useActionState(nouveauMotDePasse, undefined);
  return (
    <form action={action} className="space-y-4">
      <Champ label="Nouveau mot de passe (10 caractères minimum)">
        <ChampMotDePasse name="mot_de_passe" minLength={10} maxLength={72} autoComplete="new-password" className="champ" />
      </Champ>
      <Champ label="Confirme-le">
        <ChampMotDePasse name="confirmation" autoComplete="new-password" className="champ" />
      </Champ>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton w-full">
        {enCours ? "Enregistrement…" : "Enregistrer le mot de passe"}
      </button>
    </form>
  );
}

/** Envoie le décalage horaire de l'appareil : l'heure saisie est celle de la personne, où qu'elle soit. */
function DecalageHoraire() {
  const [decalage, setDecalage] = useState("");
  useEffect(() => setDecalage(String(new Date().getTimezoneOffset())), []);
  return <input type="hidden" name="decalage" value={decalage} />;
}
