"use client";

import { useActionState, useState } from "react";
import { connecter, creerSeance, inscrire, rejoindreAvecCode, type Etat } from "@/lib/actions";
import { MATIERES, NIVEAUX } from "@/lib/seances";

function Message({ etat }: { etat: Etat }) {
  if (etat?.erreur)
    return (
      <p role="alert" className="rounded-lg bg-alerte/10 px-3 py-2 text-sm font-bold text-alerte">
        {etat.erreur}
      </p>
    );
  if (etat?.ok)
    return (
      <p role="status" className="rounded-lg bg-ardoise/10 px-3 py-2 text-sm font-bold text-ardoise">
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
  { v: "parent", titre: "Parent", detail: "Je suis mon enfant" },
];

export function FormulaireInscription({ roleInitial }: { roleInitial?: string }) {
  const [etat, action, enCours] = useActionState(inscrire, undefined);
  const [role, setRole] = useState(ROLES.some((r) => r.v === roleInitial) ? roleInitial! : "eleve");
  return (
    <form action={action} className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-bold">Tu es…</legend>
        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <label
              key={r.v}
              className={`cursor-pointer rounded-xl border-2 p-3 text-center ${
                role === r.v ? "border-ardoise bg-ardoise text-craie" : "border-brume bg-white"
              }`}
            >
              <input type="radio" name="role" value={r.v} checked={role === r.v} onChange={() => setRole(r.v)} className="sr-only" />
              <span className="block font-bold">{r.titre}</span>
              <span className={`block text-xs ${role === r.v ? "text-brume" : "text-gris"}`}>{r.detail}</span>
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
      <Champ label="Mot de passe (8 caractères minimum)">
        <input name="mot_de_passe" type="password" required minLength={8} autoComplete="new-password" className="champ" />
      </Champ>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton w-full">
        {enCours ? "Création…" : "Créer mon compte"}
      </button>
    </form>
  );
}

export function FormulaireConnexion() {
  const [etat, action, enCours] = useActionState(connecter, undefined);
  return (
    <form action={action} className="space-y-4">
      <Champ label="E-mail">
        <input name="email" type="email" required autoComplete="email" className="champ" />
      </Champ>
      <Champ label="Mot de passe">
        <input name="mot_de_passe" type="password" required autoComplete="current-password" className="champ" />
      </Champ>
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
        <Champ label="Début (heure d'Abidjan)">
          <input name="debut" type="datetime-local" required className="champ" />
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
          className="champ font-titre text-xl font-bold uppercase tracking-[0.2em]"
        />
        <button disabled={enCours} className="bouton shrink-0">
          {enCours ? "…" : "Rejoindre"}
        </button>
      </div>
      <Message etat={etat} />
    </form>
  );
}
