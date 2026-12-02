"use client";

import { useActionState, useState } from "react";
import { enregistrerProfil, envoyerDemande } from "@/lib/actions-repetiteurs";
import type { Etat } from "@/lib/actions";
import { MATIERES, NIVEAUX } from "@/lib/seances";
import { COMMUNES, type ProfilRepetiteur } from "@/lib/repetiteurs";

export function Message({ etat }: { etat: Etat }) {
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

export function Cases({ nom, options, choisis, max }: { nom: string; options: readonly string[]; choisis: string[]; max: number }) {
  const [sel, setSel] = useState<string[]>(choisis);
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const actif = sel.includes(o);
        return (
          <label
            key={o}
            className={`cursor-pointer rounded-full border-2 px-3 py-1.5 text-sm ${actif ? "border-bic bg-bic text-white" : "border-ligne bg-white"}`}
          >
            <input
              type="checkbox"
              name={nom}
              value={o}
              checked={actif}
              onChange={() => setSel((s) => (actif ? s.filter((x) => x !== o) : s.length < max ? [...s, o] : s))}
              className="sr-only"
            />
            {o}
          </label>
        );
      })}
    </div>
  );
}

export function FormulaireProfil({ profil, telephone }: { profil: ProfilRepetiteur | null; telephone: string }) {
  const [etat, action, enCours] = useActionState(enregistrerProfil, undefined);
  return (
    <form action={action} className="space-y-7">
      <label className="block">
        <span className="mb-1 block font-bold">Présente-toi</span>
        <span className="mb-2 block text-sm text-gris">Ta façon d&apos;expliquer, ton expérience, les élèves que tu as aidés. Les familles lisent ça en premier.</span>
        <textarea name="bio" rows={6} maxLength={1200} defaultValue={profil?.bio ?? ""} className="champ" />
      </label>
      <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
        <label className="block">
          <span className="mb-1 block font-bold">Études ou diplôme</span>
          <input name="etudes" maxLength={160} defaultValue={profil?.etudes ?? ""} placeholder="Licence 3 de Mathématiques, Université Félix Houphouët-Boigny" className="champ" />
        </label>
        <label className="block">
          <span className="mb-1 block font-bold">Années d&apos;expérience</span>
          <input name="experience_ans" type="number" min={0} max={50} defaultValue={profil?.experience_ans ?? ""} className="champ" />
        </label>
      </div>
      <fieldset>
        <legend className="mb-2 font-bold">Matières (6 au maximum)</legend>
        <Cases nom="matieres" options={MATIERES} choisis={profil?.matieres ?? []} max={6} />
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">Niveaux</legend>
        <Cases nom="niveaux" options={NIVEAUX} choisis={profil?.niveaux ?? []} max={8} />
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">Comment tu donnes cours</legend>
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="a_domicile" defaultChecked={profil?.a_domicile ?? true} className="size-5 accent-bic" /> À domicile
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="en_ligne" defaultChecked={profil?.en_ligne ?? true} className="size-5 accent-bic" /> En ligne, sur Kôrô
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">Communes où tu te déplaces (8 au maximum)</legend>
        <Cases nom="communes" options={COMMUNES} choisis={profil?.communes ?? []} max={8} />
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block font-bold">Tarif indicatif par heure (F CFA)</span>
          <input name="tarif_heure" type="number" min={500} max={100000} step={500} defaultValue={profil?.tarif_heure ?? ""} placeholder="3000" className="champ" />
        </label>
        <label className="block">
          <span className="mb-1 block font-bold">Téléphone</span>
          <input name="telephone" type="tel" defaultValue={telephone} placeholder="+225 07 00 00 00 00" className="champ" />
          <span className="mt-1 block text-sm text-gris">Montré seulement aux familles dont tu acceptes la demande.</span>
        </label>
      </div>
      <label className="flex items-start gap-3 rounded-lg border-2 border-ligne bg-white p-4">
        <input type="checkbox" name="publie" defaultChecked={profil?.publie ?? false} className="mt-1 size-5 accent-bic" />
        <span>
          <span className="block font-bold">Rendre mon profil visible</span>
          <span className="text-sm text-gris">Les familles pourront te trouver dans la recherche, une fois ton profil vérifié par l&apos;équipe.</span>
        </span>
      </label>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton">
        {enCours ? "Enregistrement…" : "Enregistrer mon profil"}
      </button>
    </form>
  );
}

export function FormulaireDemande({
  repetiteurId,
  matieres,
  niveaux,
  communes,
  aDomicile,
  enLigne,
}: {
  repetiteurId: string;
  matieres: string[];
  niveaux: string[];
  communes: string[];
  aDomicile: boolean;
  enLigne: boolean;
}) {
  const [etat, action, enCours] = useActionState(envoyerDemande, undefined);
  const [mode, setMode] = useState(aDomicile ? "domicile" : "en_ligne");
  if (etat?.ok) return <Message etat={etat} />;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="repetiteur_id" value={repetiteurId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Matière</span>
          <select name="matiere" required className="champ" defaultValue={matieres[0]}>
            {matieres.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Niveau de l&apos;élève</span>
          <select name="niveau" required className="champ" defaultValue={niveaux[0]}>
            {niveaux.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset>
        <legend className="mb-1 text-sm font-bold">Où se passent les cours</legend>
        <div className="flex flex-wrap gap-4">
          {aDomicile && (
            <label className="flex items-center gap-2">
              <input type="radio" name="mode" value="domicile" checked={mode === "domicile"} onChange={() => setMode("domicile")} className="accent-bic" /> À la maison
            </label>
          )}
          {enLigne && (
            <label className="flex items-center gap-2">
              <input type="radio" name="mode" value="en_ligne" checked={mode === "en_ligne"} onChange={() => setMode("en_ligne")} className="accent-bic" /> En ligne
            </label>
          )}
          {aDomicile && enLigne && (
            <label className="flex items-center gap-2">
              <input type="radio" name="mode" value="les_deux" checked={mode === "les_deux"} onChange={() => setMode("les_deux")} className="accent-bic" /> Les deux
            </label>
          )}
        </div>
      </fieldset>
      {mode !== "en_ligne" && (
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Ta commune</span>
          <select name="commune" required className="champ" defaultValue={communes[0] ?? ""}>
            {COMMUNES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      )}
      <label className="block">
        <span className="mb-1 block text-sm font-bold">Ton besoin</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={1000}
          rows={4}
          placeholder="Mon fils est en 3e, il prépare le BEPC et a du mal en géométrie. Deux séances par semaine, le soir."
          className="champ"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-bold">Ton téléphone</span>
        <input name="telephone" type="tel" required placeholder="+225 07 00 00 00 00" className="champ" />
        <span className="mt-1 block text-sm text-gris">Visible seulement par ce répétiteur.</span>
      </label>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton w-full">
        {enCours ? "Envoi…" : "Envoyer ma demande"}
      </button>
    </form>
  );
}
