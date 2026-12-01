"use client";

import { useState } from "react";

// Champ mot de passe avec bouton pour afficher ou masquer ce qu'on tape.
export default function ChampMotDePasse({
  name,
  autoComplete,
  minLength,
  maxLength,
  className,
}: {
  name: string;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
  maxLength?: number;
  className: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="relative mt-1 block">
      <input
        name={name}
        type={visible ? "text" : "password"}
        required
        minLength={minLength}
        maxLength={maxLength}
        autoComplete={autoComplete}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={`${className.replace(/\bmt-1\b/, "")} pr-28`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-pressed={visible}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        className="absolute inset-y-0 right-1.5 my-1.5 flex items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-bic hover:bg-bic/10"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current" strokeWidth={2}>
          {visible ? (
            <>
              <path d="M3 3l18 18" strokeLinecap="round" />
              <path d="M10.6 6.1A9.9 9.9 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6a9 9 0 0 0 4.4-1.1" strokeLinecap="round" />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6Z" strokeLinejoin="round" />
              <circle cx="12" cy="12" r="3" />
            </>
          )}
        </svg>
        {visible ? "Masquer" : "Afficher"}
      </button>
    </span>
  );
}
