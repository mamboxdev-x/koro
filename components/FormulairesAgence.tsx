"use client";

import { useActionState, useState } from "react";
import { ajouterSuivi, creerBesoin, demanderRemplacement, laisserAvis, proposer } from "@/lib/actions-agence";
import { Cases, Message } from "@/components/FormulairesRepetiteurs";
import { COMPETENCES, MAITRISE } from "@/lib/agence";
import { MATIERES, NIVEAUX } from "@/lib/seances";
import { COMMUNES } from "@/lib/repetiteurs";

// Famille : décrire son besoin -------------------------------------------------------------
export function FormulaireBesoin({ telephone }: { telephone: string }) {
  const [etat, action, enCours] = useActionState(creerBesoin, undefined);
  const [mode, setMode] = useState("domicile");
  return (
    <form action={action} className="space-y-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block font-bold">Prénom de l&apos;élève</span>
          <input name="eleve_prenom" required minLength={2} maxLength={40} className="champ" />
        </label>
        <label className="block">
          <span className="mb-1 block font-bold">Classe</span>
          <select name="niveau" required defaultValue="" className="champ">
            <option value="" disabled>Choisir</option>
            {NIVEAUX.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset>
        <legend className="mb-2 font-bold">Matières (3 au maximum)</legend>
        <Cases nom="matieres" options={MATIERES} choisis={[]} max={3} />
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">Où se passent les cours ?</legend>
        <div className="flex flex-wrap gap-2">
          {[
            ["domicile", "À la maison"],
            ["en_ligne", "En ligne, dans Kôrô"],
            ["les_deux", "Les deux"],
          ].map(([v, l]) => (
            <label key={v} className={`cursor-pointer rounded-full border-2 px-3 py-1.5 text-sm ${mode === v ? "border-bic bg-bic text-white" : "border-ligne bg-white"}`}>
              <input type="radio" name="mode" value={v} checked={mode === v} onChange={() => setMode(v)} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      {mode !== "en_ligne" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block font-bold">Commune</span>
            <select name="commune" required defaultValue="" className="champ">
              <option value="" disabled>Choisir</option>
              {COMMUNES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-bold">Quartier <span className="font-normal text-gris">(facultatif)</span></span>
            <input name="quartier" maxLength={80} placeholder="Riviera 3, Angré, Sideci…" className="champ" />
          </label>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block font-bold">Jours et heures</span>
          <input name="creneaux" required minLength={3} maxLength={300} placeholder="Mercredi après-midi, samedi matin" className="champ" />
        </label>
        <label className="block">
          <span className="mb-1 block font-bold">Budget par séance <span className="font-normal text-gris">(facultatif)</span></span>
          <input name="budget_seance" type="number" min={1000} max={100000} step={500} placeholder="5000" className="champ" />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block font-bold">Ce que vous attendez</span>
        <span className="mb-2 block text-sm text-gris">Les difficultés, l&apos;examen visé, la moyenne actuelle. Plus c&apos;est précis, mieux on choisit.</span>
        <textarea name="objectif" required minLength={10} maxLength={1000} rows={4} className="champ" placeholder="Fatou a 8 de moyenne en maths, elle bloque sur les équations. On vise le BEPC." />
      </label>
      <label className="block sm:max-w-xs">
        <span className="mb-1 block font-bold">Téléphone (WhatsApp si possible)</span>
        <input name="telephone" required defaultValue={telephone} inputMode="tel" className="champ" />
      </label>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton">
        {enCours ? "Envoi…" : "Envoyer mon besoin"}
      </button>
    </form>
  );
}

// Répétiteur : fiche après chaque cours ------------------------------------------------------
export function FormulaireSuivi({ demandeId, matieres }: { demandeId: string; matieres: string[] }) {
  const [etat, action, enCours] = useActionState(ajouterSuivi, undefined);
  const [matiere, setMatiere] = useState(matieres[0] ?? MATIERES[0]);
  const [present, setPresent] = useState(true);
  const [lignes, setLignes] = useState<{ nom: string; niveau: number }[]>([]);
  const suggestions = (COMPETENCES[matiere] ?? []).filter((c) => !lignes.some((l) => l.nom === c));
  const aujourdhui = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Abidjan" });

  const ajouter = (nom: string) => nom && lignes.length < 8 && setLignes((l) => [...l, { nom, niveau: 0 }]);
  const [libre, setLibre] = useState("");

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="demande_id" value={demandeId} />
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block font-bold">Date du cours</span>
          <input type="date" name="date_cours" required defaultValue={aujourdhui} max={aujourdhui} className="champ" />
        </label>
        <label className="block">
          <span className="mb-1 block font-bold">Durée (min)</span>
          <input type="number" name="duree_min" required min={15} max={300} step={15} defaultValue={90} className="champ" />
        </label>
        <label className="block">
          <span className="mb-1 block font-bold">Matière</span>
          <select name="matiere" value={matiere} onChange={(e) => { setMatiere(e.target.value); setLignes([]); }} className="champ">
            {(matieres.length ? matieres : MATIERES).map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {[
          ["present", "L'élève était là"],
          ["absent", "L'élève était absent"],
        ].map(([v, l]) => (
          <label key={v} className={`cursor-pointer rounded-full border-2 px-3 py-1.5 text-sm ${(v === "present") === present ? "border-bic bg-bic text-white" : "border-ligne bg-white"}`}>
            <input type="radio" name="present" value={v} checked={(v === "present") === present} onChange={() => setPresent(v === "present")} className="sr-only" />
            {l}
          </label>
        ))}
      </div>

      {present && (
        <>
          <fieldset>
            <legend className="font-bold">Compétences travaillées aujourd&apos;hui</legend>
            <p className="mb-3 text-sm text-gris">Pour chacune, où en est l&apos;élève à la fin du cours ? Les parents suivent l&apos;évolution d&apos;un cours à l&apos;autre.</p>
            <div className="space-y-3">
              {lignes.map((l, i) => (
                <div key={l.nom} className="rounded-lg border-2 border-ligne bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <input type="hidden" name={`comp_${i}`} value={l.nom} />
                    <p className="font-bold">{l.nom}</p>
                    <button type="button" onClick={() => setLignes((x) => x.filter((_, j) => j !== i))} className="text-sm text-rouge underline">
                      Retirer
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {([1, 2, 3, 4] as const).map((n) => (
                      <label key={n} className={`cursor-pointer rounded-full border-2 px-3 py-1 text-sm ${l.niveau === n ? "border-bic bg-bic text-white" : "border-ligne"}`}>
                        <input
                          type="radio"
                          name={`niv_${i}`}
                          value={n}
                          checked={l.niveau === n}
                          onChange={() => setLignes((x) => x.map((y, j) => (j === i ? { ...y, niveau: n } : y)))}
                          className="sr-only"
                          required
                        />
                        {MAITRISE[n].court}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {lignes.length < 8 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((c) => (
                  <button key={c} type="button" onClick={() => ajouter(c)} className="rounded-full border-2 border-dashed border-ligne px-3 py-1 text-sm hover:border-bic">
                    + {c}
                  </button>
                ))}
                <span className="flex items-center gap-2">
                  <input value={libre} onChange={(e) => setLibre(e.target.value)} maxLength={80} placeholder="Autre compétence" className="champ !w-48 !py-1 text-sm" />
                  <button type="button" onClick={() => { ajouter(libre.trim()); setLibre(""); }} className="text-sm font-bold text-bic underline">
                    Ajouter
                  </button>
                </span>
              </div>
            )}
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-bold">Points forts</span>
              <textarea name="points_forts" maxLength={600} rows={3} className="champ" />
            </label>
            <label className="block">
              <span className="mb-1 block font-bold">À travailler</span>
              <textarea name="a_travailler" maxLength={600} rows={3} className="champ" />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block font-bold">Devoirs pour la prochaine fois <span className="font-normal text-gris">(facultatif)</span></span>
            <textarea name="devoirs" maxLength={600} rows={2} className="champ" />
          </label>
        </>
      )}
      <Message etat={etat} />
      <button disabled={enCours} className="bouton">
        {enCours ? "Envoi…" : "Envoyer la fiche aux parents"}
      </button>
    </form>
  );
}

// Famille : avis et garantie ------------------------------------------------------------------
export function FormulaireAvis({ demandeId, note, commentaire }: { demandeId: string; note?: number; commentaire?: string }) {
  const [etat, action, enCours] = useActionState(laisserAvis, undefined);
  const [n, setN] = useState(note ?? 0);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="demande_id" value={demandeId} />
      <fieldset>
        <legend className="mb-2 font-bold">Ta note</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <label key={i} className="cursor-pointer text-3xl leading-none" aria-label={`${i} sur 5`}>
              <input type="radio" name="note" value={i} checked={n === i} onChange={() => setN(i)} className="sr-only" required />
              <span className={i <= n ? "text-bic" : "text-ligne"}>★</span>
            </label>
          ))}
        </div>
      </fieldset>
      <textarea name="commentaire" required minLength={10} maxLength={800} rows={3} defaultValue={commentaire} className="champ" placeholder="Ponctualité, pédagogie, progrès de l'élève…" />
      <Message etat={etat} />
      <button disabled={enCours} className="bouton">{note ? "Mettre à jour mon avis" : "Publier mon avis"}</button>
    </form>
  );
}

export function FormulaireRemplacement({ besoinId }: { besoinId: string }) {
  const [etat, action, enCours] = useActionState(demanderRemplacement, undefined);
  const [ouvert, setOuvert] = useState(false);
  if (etat?.ok) return <Message etat={etat} />;
  if (!ouvert)
    return (
      <button type="button" onClick={() => setOuvert(true)} className="text-sm font-bold text-rouge underline">
        Ça ne convient pas : demander un autre répétiteur
      </button>
    );
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="besoin_id" value={besoinId} />
      <label className="block">
        <span className="mb-1 block font-bold">Qu&apos;est-ce qui n&apos;a pas marché ?</span>
        <textarea name="raison" required minLength={5} maxLength={500} rows={2} className="champ" />
      </label>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton">Demander un remplacement</button>
    </form>
  );
}

// Administration : proposer jusqu'à 3 répétiteurs ---------------------------------------------
export type Candidat = { id: string; nom: string; score: number; raisons: string[]; etudes: string; tarif: number | null; note: number | null; verif: number };

export function FormulaireProposition({ besoinId, candidats }: { besoinId: string; candidats: Candidat[] }) {
  const [etat, action, enCours] = useActionState(proposer, undefined);
  const [sel, setSel] = useState<string[]>([]);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="besoin_id" value={besoinId} />
      {candidats.length === 0 && <p className="text-sm text-gris">Aucun répétiteur vérifié et publié ne correspond. Recrute dans cette matière ou cette commune.</p>}
      {candidats.map((c) => {
        const actif = sel.includes(c.id);
        return (
          <div key={c.id} className={`rounded-lg border-2 p-3 ${actif ? "border-bic bg-bic/5" : "border-ligne bg-white"}`}>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="repetiteurs"
                value={c.id}
                checked={actif}
                onChange={() => setSel((s) => (actif ? s.filter((x) => x !== c.id) : s.length < 3 ? [...s, c.id] : s))}
                className="mt-1 size-4 accent-[var(--color-bic)]"
              />
              <span className="flex-1">
                <span className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-extrabold">{c.nom}</span>
                  <span className="rounded bg-bic/10 px-2 py-0.5 text-xs font-bold text-bic">{c.score} %</span>
                </span>
                <span className="block text-sm text-gris">
                  {c.etudes} · {c.verif}/5 vérifiés{c.note ? ` · ${c.note}★` : ""}{c.tarif ? ` · ${c.tarif} F/h` : ""}
                </span>
                <span className="block text-sm">{c.raisons.join(" · ")}</span>
              </span>
            </label>
            {actif && <input name={`mot_${c.id}`} maxLength={300} placeholder="Pourquoi ce répétiteur (montré à la famille)" className="champ mt-2 text-sm" />}
          </div>
        );
      })}
      <Message etat={etat} />
      {candidats.length > 0 && (
        <button disabled={enCours || !sel.length} className="bouton">
          Proposer {sel.length || ""} répétiteur{sel.length > 1 ? "s" : ""} à la famille
        </button>
      )}
    </form>
  );
}
