"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  StartAudio,
  VideoTrack,
  useChat,
  useConnectionState,
  useLocalParticipant,
  useParticipants,
  useRoomContext,
  useTrackToggle,
  useTracks,
} from "@livekit/components-react";
import { ConnectionState, DisconnectReason, MediaDeviceFailure, RoomEvent, Track, VideoQuality, type Participant } from "livekit-client";

type Acces = { jeton: string; serveur: string; estProf: boolean };

const CLE_ECO = "koro:economie-data";

// Les problèmes de micro ou de caméra ne doivent jamais fermer la classe : on les affiche dans un bandeau.
const Alerte = createContext<(m: string) => void>(() => {});

function messageMedia(f?: MediaDeviceFailure) {
  if (f === MediaDeviceFailure.PermissionDenied)
    return "Le micro ou la caméra est bloqué. Touche le cadenas à côté de l'adresse du site, autorise le micro et la caméra, puis recharge la page.";
  if (f === MediaDeviceFailure.NotFound) return "Aucun micro ou aucune caméra trouvé sur cet appareil. Tu peux quand même écouter et écrire dans la discussion.";
  if (f === MediaDeviceFailure.DeviceInUse)
    return "Le micro ou la caméra est déjà utilisé par une autre application (appel WhatsApp, Meet…). Ferme-la, puis rallume ton micro.";
  return "Impossible d'allumer le micro ou la caméra. Tu peux quand même écouter et écrire dans la discussion.";
}

function messageConnexion(e: Error) {
  const m = `${e?.name ?? ""} ${e?.message ?? ""}`;
  if (/401|403|token|unauthori|permission/i.test(m))
    return "Le serveur vidéo a refusé l'accès. Recharge la page ; si ça continue, préviens l'équipe Kôrô.";
  if (/timeout|timed out|could not establish|pc connection|ice|network|fetch|websocket/i.test(m))
    return "Ton réseau bloque la vidéo (c'est souvent le cas des wifi d'entreprise ou d'école). Passe sur les données mobiles ou un autre wifi, puis réessaie.";
  return "La connexion à la classe a échoué. Réessaie dans un instant.";
}

/** Navigateurs intégrés (WhatsApp, Facebook, Instagram…) : ils bloquent souvent le micro et la caméra. */
function navigateurIntegre() {
  if (typeof navigator === "undefined") return false;
  return /FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok|Snapchat|; wv\)/i.test(navigator.userAgent);
}

const estProfDe = (p: Participant) => {
  try {
    return JSON.parse(p.metadata || "{}").role === "prof";
  } catch {
    return false;
  }
};

/** Salle de classe intégrée : on ne quitte jamais Kôrô pour suivre un cours. */
export function Classe({ seanceId, titre, retour }: { seanceId: string; titre: string; retour: string }) {
  const [acces, setAcces] = useState<Acces | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [economie, setEconomie] = useState(true);
  const [quitte, setQuitte] = useState(false);
  const [coupe, setCoupe] = useState(false);
  const [entre, setEntre] = useState(false);
  const [micro, setMicro] = useState(true);
  const [alerte, setAlerte] = useState<string | null>(null);
  const [detail, setDetail] = useState("");
  const [integre, setIntegre] = useState(false);
  const [sansMedia, setSansMedia] = useState(false);

  useEffect(() => {
    setIntegre(navigateurIntegre());
    setSansMedia(!navigator.mediaDevices?.getUserMedia);
  }, []);

  useEffect(() => {
    try {
      const v = localStorage.getItem(CLE_ECO);
      if (v !== null) setEconomie(v === "1");
    } catch {}
  }, []);

  const changerEconomie = (v: boolean) => {
    setEconomie(v);
    try {
      localStorage.setItem(CLE_ECO, v ? "1" : "0");
    } catch {}
  };

  useEffect(() => {
    let annule = false;
    fetch(`/api/livekit/jeton?seance=${seanceId}`, { cache: "no-store" })
      .then(async (r) => {
        const corps = await r.json().catch(() => ({}));
        if (annule) return;
        if (!r.ok) setErreur(corps.erreur ?? "Impossible d'entrer en classe.");
        else setAcces(corps);
      })
      .catch(() => !annule && setErreur("Pas de connexion. Vérifie ton réseau et réessaie."));
    return () => {
      annule = true;
    };
  }, [seanceId]);

  if (quitte)
    return (
      <Panneau>
        <p className="text-2xl font-bold">Tu as quitté la classe.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button onClick={() => location.reload()} className="bouton bouton-clair">
            Revenir en classe
          </button>
          <a href={retour} className="bouton border-2 border-papier/40 !bg-transparent">
            Retour à la séance
          </a>
        </div>
      </Panneau>
    );
  if (coupe)
    return (
      <Panneau>
        <p className="text-2xl font-bold">La connexion a été coupée.</p>
        <p className="mt-2 text-ligne">C&apos;est souvent le réseau. Vérifie ta connexion, puis reviens en classe.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button onClick={() => location.reload()} className="bouton bouton-clair">Revenir en classe</button>
          <a href={retour} className="bouton border-2 border-papier/40 !bg-transparent">Retour</a>
        </div>
      </Panneau>
    );
  if (erreur)
    return (
      <Panneau>
        <p className="mx-auto max-w-xl text-xl font-bold">{erreur}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button onClick={() => location.reload()} className="bouton bouton-clair">Réessayer</button>
          <a href={retour} className="bouton border-2 border-papier/40 !bg-transparent">Retour</a>
        </div>
        {detail && <p className="mt-6 text-xs text-ligne/60">Détail technique : {detail}</p>}
      </Panneau>
    );
  if (!acces)
    return (
      <Panneau>
        <p className="text-lg">Ouverture de la classe…</p>
      </Panneau>
    );

  // Salle d'attente : un vrai clic avant d'entrer, pour que le téléphone accepte le micro et le son.
  if (!entre)
    return (
      <Panneau>
        <p className="text-sm uppercase tracking-wide text-ligne">Classe Kôrô</p>
        <h1 className="mt-1 text-3xl font-extrabold">{titre}</h1>
        {integre && (
          <p className="mx-auto mt-5 max-w-md rounded-lg bg-surligneur p-3 text-left text-encre">
            <strong>Tu as ouvert Kôrô depuis WhatsApp ou Facebook.</strong> Ces applications bloquent souvent le micro. Ouvre plutôt le lien dans
            Chrome ou Safari : menu ⋮ ou ⋯, puis « Ouvrir dans le navigateur ».
          </p>
        )}
        {sansMedia && !integre && (
          <p className="mx-auto mt-5 max-w-md rounded-lg bg-surligneur p-3 text-left text-encre">
            Ce navigateur ne permet pas d&apos;utiliser le micro. Tu pourras écouter et écrire. Pour parler, ouvre Kôrô dans Chrome ou Safari à jour.
          </p>
        )}
        <label className="mx-auto mt-6 flex w-fit cursor-pointer items-center gap-3 text-lg">
          <input type="checkbox" checked={micro && !sansMedia} disabled={sansMedia} onChange={(e) => setMicro(e.target.checked)} className="size-5 accent-white" />
          Entrer avec mon micro allumé
        </label>
        <p className="mt-2 text-sm text-ligne">Le téléphone va te demander l&apos;autorisation : réponds « Autoriser ».</p>
        <button onClick={() => setEntre(true)} className="bouton bouton-clair mt-6 text-lg">Entrer en classe</button>
      </Panneau>
    );

  return (
    <LiveKitRoom
      serverUrl={acces.serveur}
      token={acces.jeton}
      connect
      audio={micro && !sansMedia}
      video={acces.estProf && !economie && !sansMedia}
      options={{ adaptiveStream: true, dynacast: true }}
      connectOptions={{ autoSubscribe: false }}
      onDisconnected={(raison) => (raison === DisconnectReason.CLIENT_INITIATED || raison === undefined ? setQuitte(true) : setCoupe(true))}
      onMediaDeviceFailure={(f) => setAlerte(messageMedia(f))}
      onError={(e) => {
        const f = MediaDeviceFailure.getFailure(e);
        if (f) return setAlerte(messageMedia(f));
        setDetail(`${e?.name ?? ""}: ${e?.message ?? ""}`.slice(0, 200));
        setErreur(messageConnexion(e));
      }}
      className="flex h-dvh flex-col bg-nuit text-white"
    >
      <Alerte.Provider value={setAlerte}>
      <Abonnements economie={economie} />
      <RoomAudioRenderer />
      <EnTete titre={titre} economie={economie} changerEconomie={changerEconomie} />
      {alerte && (
        <div role="alert" className="flex items-start gap-3 bg-surligneur px-4 py-2 text-encre">
          <p className="flex-1 text-sm font-bold">{alerte}</p>
          <button onClick={() => setAlerte(null)} className="text-sm underline">Fermer</button>
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <Scene economie={economie} />
        <Cote />
      </div>
      <Commandes estProf={acces.estProf} economie={economie} />
      </Alerte.Provider>
    </LiveKitRoom>
  );
}

function Panneau({ children }: { children: React.ReactNode }) {
  return <div className="grid h-dvh place-items-center bg-nuit p-6 text-center text-white"><div>{children}</div></div>;
}

/**
 * Décide quelles pistes télécharger.
 * Toujours : le son de tout le monde et l'écran partagé.
 * Mode économie : aucune caméra. Sinon : toutes les caméras, en qualité adaptée.
 */
function Abonnements({ economie }: { economie: boolean }) {
  const room = useRoomContext();
  useEffect(() => {
    const appliquer = () => {
      room.remoteParticipants.forEach((p) => {
        p.trackPublications.forEach((pub) => {
          const veut =
            pub.kind === Track.Kind.Audio || pub.source === Track.Source.ScreenShare || (!economie && pub.source === Track.Source.Camera);
          pub.setSubscribed(veut);
          if (veut && pub.source === Track.Source.Camera) pub.setVideoQuality(estProfDe(p) ? VideoQuality.MEDIUM : VideoQuality.LOW);
        });
      });
    };
    appliquer();
    room.on(RoomEvent.TrackPublished, appliquer).on(RoomEvent.ParticipantConnected, appliquer).on(RoomEvent.ParticipantMetadataChanged, appliquer);
    return () => {
      room.off(RoomEvent.TrackPublished, appliquer).off(RoomEvent.ParticipantConnected, appliquer).off(RoomEvent.ParticipantMetadataChanged, appliquer);
    };
  }, [room, economie]);

  // En mode économie, l'élève coupe aussi sa propre caméra.
  const { localParticipant } = useLocalParticipant();
  useEffect(() => {
    if (economie && !estProfDe(localParticipant)) localParticipant.setCameraEnabled(false).catch(() => {});
  }, [economie, localParticipant]);
  return null;
}

function EnTete({ titre, economie, changerEconomie }: { titre: string; economie: boolean; changerEconomie: (v: boolean) => void }) {
  const etat = useConnectionState();
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-papier/10 px-4 py-2">
      <div className="min-w-0">
        <p className="truncate text-lg font-bold">{titre}</p>
        <p className="text-xs text-ligne">
          {etat === ConnectionState.Connected
            ? "En classe"
            : etat === ConnectionState.Reconnecting
              ? "Connexion instable, reconnexion…"
              : "Connexion…"}
        </p>
      </div>
      <label className="flex cursor-pointer items-center gap-2 rounded-full bg-nuit-2 px-3 py-1.5 text-sm">
        <input type="checkbox" checked={economie} onChange={(e) => changerEconomie(e.target.checked)} className="size-4 accent-surligneur" />
        Économie de data
      </label>
      <StartAudio label="Activer le son" className="bouton bouton-clair !py-1.5 text-sm" />
    </header>
  );
}

/** La scène : l'écran partagé s'il existe, sinon la caméra du répétiteur, sinon la galerie. */
function Scene({ economie }: { economie: boolean }) {
  const ecrans = useTracks([Track.Source.ScreenShare], { onlySubscribed: false }).filter((t) => t.publication?.isSubscribed || t.participant.isLocal);
  const cameras = useTracks([Track.Source.Camera], { onlySubscribed: false }).filter(
    (t) => t.publication && !t.publication.isMuted && (t.publication.isSubscribed || t.participant.isLocal),
  );
  const participants = useParticipants();
  const prof = participants.find(estProfDe);

  const principal = ecrans[0] ?? cameras.find((t) => estProfDe(t.participant));
  const autres = economie ? [] : cameras.filter((t) => t !== principal);

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2 p-2">
      <div className="relative grid min-h-0 flex-1 place-items-center overflow-hidden rounded-xl bg-encre">
        {principal?.publication ? (
          <VideoTrack trackRef={principal as Parameters<typeof VideoTrack>[0]["trackRef"]} className="h-full w-full object-contain" />
        ) : (
          <div className="p-6 text-center">
            <p className="text-3xl font-bold">{prof ? prof.name : "En attente du répétiteur"}</p>
            <p className="mt-2 text-ligne">
              {prof
                ? economie
                  ? "Mode économie : tu entends le cours. L'écran partagé s'affichera ici."
                  : "Le répétiteur n'a pas allumé sa caméra."
                : "La séance commencera dès son arrivée."}
            </p>
          </div>
        )}
        {principal && (
          <span className="absolute bottom-2 left-2 rounded bg-encre/80 px-2 py-0.5 text-sm">
            {principal.participant.name}
            {principal.source === Track.Source.ScreenShare ? " (écran partagé)" : ""}
          </span>
        )}
      </div>
      {autres.length > 0 && (
        <div className="flex gap-2 overflow-x-auto">
          {autres.map((t) => (
            <div key={`${t.participant.identity}-${t.source}`} className="relative h-24 w-36 shrink-0 overflow-hidden rounded-lg bg-encre">
              <VideoTrack trackRef={t as Parameters<typeof VideoTrack>[0]["trackRef"]} className="h-full w-full object-cover" />
              <span className="absolute bottom-1 left-1 rounded bg-encre/80 px-1.5 text-xs">{t.participant.name}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** Colonne de droite : présents (avec main levée) et discussion écrite. */
function Cote() {
  const participants = useParticipants();
  const { chatMessages, send, isSending } = useChat();
  const [texte, setTexte] = useState("");
  const fin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Les navigateurs récents renvoient une promesse : on ne la retourne pas à React.
    fin.current?.scrollIntoView({ block: "end" });
  }, [chatMessages.length]);

  const tries = useMemo(
    () => [...participants].sort((a, b) => Number(estProfDe(b)) - Number(estProfDe(a)) || Number(!!b.attributes.main) - Number(!!a.attributes.main)),
    [participants],
  );

  return (
    <aside className="flex max-h-[45dvh] w-full flex-col border-papier/10 md:max-h-none md:w-80 md:border-l">
      <div className="border-b border-papier/10 p-3">
        <p className="mb-2 text-sm font-bold text-ligne">Présents ({participants.length})</p>
        <ul className="max-h-36 space-y-1 overflow-y-auto text-sm">
          {tries.map((p) => (
            <li key={p.identity} className="flex items-center justify-between gap-2">
              <span className="truncate">
                {p.name}
                {p.isLocal ? " (toi)" : ""}
                {estProfDe(p) && <span className="ml-1 rounded bg-surligneur px-1 text-xs font-bold text-encre">prof</span>}
              </span>
              <span className="flex shrink-0 items-center gap-1 text-xs">
                {p.attributes.main === "1" && <span className="rounded bg-surligneur px-1 font-bold text-encre">✋ main levée</span>}
                {p.isSpeaking && <span className="text-surligneur">parle</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm" aria-live="polite">
          {chatMessages.length === 0 && <p className="text-ligne">Pose ta question ici si tu ne peux pas parler.</p>}
          {chatMessages.map((m) => (
            <p key={m.id}>
              <span className="font-bold text-surligneur">{m.from?.name ?? "?"} : </span>
              {m.message}
            </p>
          ))}
          <div ref={fin} />
        </div>
        <form
          className="flex gap-2 border-t border-papier/10 p-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const t = texte.trim();
            if (!t) return;
            setTexte("");
            await send(t.slice(0, 500)).catch(() => setTexte(t));
          }}
        >
          <input
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            maxLength={500}
            placeholder="Écrire à la classe…"
            aria-label="Message à la classe"
            className="min-w-0 flex-1 rounded-lg bg-nuit-2 px-3 py-2 text-white placeholder:text-ligne/70"
          />
          <button disabled={isSending} className="bouton bouton-clair !px-3 !py-2 text-sm">
            Envoyer
          </button>
        </form>
      </div>
    </aside>
  );
}

function BoutonPiste({ source, libelleOn, libelleOff }: { source: Track.Source.Microphone | Track.Source.Camera | Track.Source.ScreenShare; libelleOn: string; libelleOff: string }) {
  const alerter = useContext(Alerte);
  const { toggle, enabled, pending } = useTrackToggle({ source, onDeviceError: (e) => alerter(messageMedia(MediaDeviceFailure.getFailure(e))) });
  return (
    <button
      onClick={() => toggle().catch((e: unknown) => alerter(messageMedia(MediaDeviceFailure.getFailure(e))))}
      disabled={pending}
      aria-pressed={enabled}
      className={`rounded-full px-4 py-2.5 text-sm font-bold ${enabled ? "bg-papier text-encre" : "bg-nuit-2 text-white"}`}
    >
      {enabled ? libelleOn : libelleOff}
    </button>
  );
}

function Commandes({ estProf, economie }: { estProf: boolean; economie: boolean }) {
  const room = useRoomContext();
  const { localParticipant } = useLocalParticipant();
  const mainLevee = localParticipant.attributes.main === "1";
  const [, forcer] = useState(0);
  useEffect(() => {
    const maj = () => forcer((n) => n + 1);
    room.on(RoomEvent.ParticipantAttributesChanged, maj);
    return () => {
      room.off(RoomEvent.ParticipantAttributesChanged, maj);
    };
  }, [room]);

  return (
    <footer className="flex flex-wrap items-center justify-center gap-2 border-t border-papier/10 p-3">
      <BoutonPiste source={Track.Source.Microphone} libelleOn="Micro allumé" libelleOff="Micro coupé" />
      {(estProf || !economie) && <BoutonPiste source={Track.Source.Camera} libelleOn="Caméra allumée" libelleOff="Caméra éteinte" />}
      {estProf && <BoutonPiste source={Track.Source.ScreenShare} libelleOn="Arrêter le partage" libelleOff="Partager mon écran" />}
      {!estProf && (
        <button
          onClick={() => localParticipant.setAttributes({ main: mainLevee ? "" : "1" }).catch(() => {})}
          aria-pressed={mainLevee}
          className={`rounded-full px-4 py-2.5 text-sm font-bold ${mainLevee ? "bg-surligneur text-encre" : "bg-nuit-2"}`}
        >
          {mainLevee ? "Baisser la main" : "✋ Lever la main"}
        </button>
      )}
      <button onClick={() => room.disconnect()} className="rounded-full bg-rouge px-4 py-2.5 text-sm font-bold text-white">
        Quitter
      </button>
    </footer>
  );
}
