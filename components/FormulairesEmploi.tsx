"use client";

import { useActionState, useEffect, useState } from "react";
import { ajouterCreneau, annulerDate } from "@/lib/actions-agence";
import { Message } from "@/components/FormulairesRepetiteurs";
import { JOURS } from "@/lib/emploi";

export function FormulaireCreneau({ demandeId, modeParDefaut }: { demandeId: string; modeParDefaut: "domicile" | "en_ligne" }) {
  const [etat, action, enCours] = useActionState(ajouterCreneau, undefined);
  const [decalage, setDecalage] = useState("0");
  useEffect(() => setDecalage(String(new Date().getTimezoneOffset())), []);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="demande_id" value={demandeId} />
      <input type="hidden" name="decalage" value={decalage} />
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Jour</span>
          <select name="jour" required defaultValue="3" className="champ">
            {JOURS.map((j, i) => (
              <option key={j} value={i + 1}>{j}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Heure</span>
          <input name="heure" type="time" required defaultValue="15:00" step={900} className="champ" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Durée</span>
          <select name="duree_min" defaultValue="90" className="champ">
            <option value="60">1 h</option>
            <option value="90">1 h 30</option>
            <option value="120">2 h</option>
            <option value="150">2 h 30</option>
            <option value="180">3 h</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Où</span>
          <select name="mode" defaultValue={modeParDefaut} className="champ">
            <option value="domicile">À la maison</option>
            <option value="en_ligne">En ligne</option>
          </select>
        </label>
      </div>
      <Message etat={etat} />
      <button disabled={enCours} className="bouton !py-2">Ajouter ce créneau chaque semaine</button>
    </form>
  );
}

export function AnnulerUneDate({ creneauId, date }: { creneauId: string; date: string }) {
  const [etat, action, enCours] = useActionState(annulerDate, undefined);
  const [ouvert, setOuvert] = useState(false);
  if (etat?.ok) return <p className="mt-1 text-sm font-bold text-rouge">{etat.ok}</p>;
  if (!ouvert)
    return (
      <button type="button" onClick={() => setOuvert(true)} className="mt-1 text-sm text-gris underline">
        Annuler ce cours
      </button>
    );
  return (
    <form action={action} className="mt-2 flex flex-wrap items-center gap-2">
      <input type="hidden" name="creneau_id" value={creneauId} />
      <input type="hidden" name="date_cours" value={date} />
      <input name="raison" required minLength={3} maxLength={200} placeholder="Raison (malade, examen…)" className="champ !w-56 !py-1 text-sm" />
      <button disabled={enCours} className="text-sm font-bold text-rouge underline">Confirmer l&apos;annulation</button>
      {etat?.erreur && <p className="w-full text-sm text-rouge">{etat.erreur}</p>}
    </form>
  );
}
