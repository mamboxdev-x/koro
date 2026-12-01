import { NextResponse, type NextRequest } from "next/server";
import { AccessToken } from "livekit-server-sdk";
import { session } from "@/lib/session";
import { fenetreClasse, type Seance } from "@/lib/seances";

export const dynamic = "force-dynamic";

/**
 * Délivre un jeton d'accès à la classe d'une séance.
 * Seuls le répétiteur de la séance et ses élèves inscrits l'obtiennent (contrôlé par la RLS),
 * et seulement pendant la fenêtre d'ouverture de la classe.
 */
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("seance") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ erreur: "Séance invalide." }, { status: 400 });

  const s = await session();
  if (!s) return NextResponse.json({ erreur: "Connecte-toi d'abord." }, { status: 401 });

  const { data: seance } = await s.supabase
    .from("seances")
    .select("id, repetiteur_id, debut, duree_min, statut")
    .eq("id", id)
    .maybeSingle<Pick<Seance, "id" | "repetiteur_id" | "debut" | "duree_min" | "statut">>();
  if (!seance) return NextResponse.json({ erreur: "Séance introuvable." }, { status: 404 });
  if (seance.statut === "annulee") return NextResponse.json({ erreur: "Cette séance a été annulée." }, { status: 410 });

  const fenetre = fenetreClasse(seance);
  if (fenetre.etat !== "ouverte") {
    return NextResponse.json(
      { erreur: fenetre.etat === "bientot" ? "La classe n'est pas encore ouverte." : "Cette séance est terminée." },
      { status: 403 },
    );
  }

  const cle = process.env.LIVEKIT_API_KEY;
  const secret = process.env.LIVEKIT_API_SECRET;
  if (!cle || !secret || !process.env.NEXT_PUBLIC_LIVEKIT_URL) {
    return NextResponse.json({ erreur: "La classe vidéo n'est pas encore configurée." }, { status: 503 });
  }

  const estProf = seance.repetiteur_id === s.user.id;
  const jeton = new AccessToken(cle, secret, {
    identity: s.user.id,
    name: s.profil.nom,
    metadata: JSON.stringify({ role: estProf ? "prof" : "eleve" }),
    ttl: "4h",
  });
  jeton.addGrant({
    room: `seance-${seance.id}`,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    canUpdateOwnMetadata: true,
    roomAdmin: estProf,
  });

  return NextResponse.json(
    { jeton: await jeton.toJwt(), serveur: process.env.NEXT_PUBLIC_LIVEKIT_URL, estProf },
    { headers: { "Cache-Control": "no-store" } },
  );
}
