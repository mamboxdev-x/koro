"use client";

import { useEffect, useState } from "react";

type Invite = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const CLE = "koro:installation-ignoree";

// Enregistre le service worker et propose d'installer le site comme une application :
// bouton natif sur Android/Chrome, explication sur iPhone (Safari n'a pas de bouton).
export default function Installer() {
  const [invite, setInvite] = useState<Invite | null>(null);
  const [iphone, setIphone] = useState(false);
  const [aide, setAide] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const installe =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    let ignore = false;
    try {
      const t = Number(window.localStorage.getItem(CLE) ?? 0);
      ignore = Date.now() - t < 14 * 24 * 3600 * 1000;
    } catch {
      // stockage indisponible
    }
    if (installe || ignore) return;

    const surInvite = (e: Event) => {
      e.preventDefault();
      setInvite(e as Invite);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", surInvite);

    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/i.test(ua) && /Safari/i.test(ua) && !/CriOS|FxiOS/i.test(ua)) {
      setIphone(true);
      const minuterie = setTimeout(() => setVisible(true), 8000);
      return () => {
        clearTimeout(minuterie);
        window.removeEventListener("beforeinstallprompt", surInvite);
      };
    }
    return () => window.removeEventListener("beforeinstallprompt", surInvite);
  }, []);

  function fermer() {
    setVisible(false);
    try {
      window.localStorage.setItem(CLE, String(Date.now()));
    } catch {
      // stockage indisponible
    }
  }

  async function installer() {
    if (invite) {
      await invite.prompt();
      await invite.userChoice;
      setInvite(null);
      setVisible(false);
    } else if (iphone) {
      setAide(true);
    }
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Installer l’application"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md rounded-2xl border-2 border-ligne bg-white p-4 shadow-[0_16px_40px_rgba(29,63,154,0.18)] sm:bottom-5"
    >
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon-192.png" alt="" width={44} height={44} className="rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-encre">Kôrô sur ton écran d’accueil</p>
          <p className="text-sm text-gris">S’ouvre comme une appli, sans passer par le Play Store.</p>
        </div>
      </div>

      {aide ? (
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-gris">
          <li>
            Touche le bouton <strong>Partager</strong> (le carré avec une flèche vers le haut) en bas de Safari.
          </li>
          <li>
            Choisis <strong>Sur l’écran d’accueil</strong>, puis <strong>Ajouter</strong>.
          </li>
        </ol>
      ) : null}

      <div className="mt-3 flex gap-2">
        {!aide && (
          <button
            type="button"
            onClick={installer}
            className="flex-1 bouton !py-2.5 text-sm"
          >
            Installer
          </button>
        )}
        <button
          type="button"
          onClick={fermer}
          className={`${aide ? "flex-1" : ""} rounded-md border-2 border-ligne px-4 py-2.5 text-sm font-bold text-gris hover:border-bic`}
        >
          {aide ? "Compris" : "Plus tard"}
        </button>
      </div>
    </div>
  );
}
