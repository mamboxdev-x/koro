import { createHash } from "node:crypto";
import { headers } from "next/headers";
import type { createClient } from "@/lib/supabase/server";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

// Version des CGU acceptée à l'inscription (à changer quand le texte change).
export const CGU_VERSION = "2026-12";
export const MOT_DE_PASSE_MIN = 10;

// Redirection après connexion : uniquement un chemin local ("/…"), jamais "//…" ni "/\…".
export function safeNext(next: string | null | undefined, defaut = "/"): string {
  if (!next) return defaut;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return defaut;
  if (/[\u0000-\u001f]/.test(next)) return defaut;
  return next;
}

export async function ipClient(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
}

type Regle = { cle: string; max: number; minutes: number };

// Vrai si l'une des règles est dépassée. En cas de panne de la base, on laisse passer
// (Supabase et le pare-feu Vercel limitent aussi de leur côté).
export async function limiteAtteinte(supabase: SupabaseClient, regles: Regle[]): Promise<boolean> {
  try {
    const comptes = await Promise.all(
      regles.map((r) => supabase.rpc("tentatives_recentes", { p_cle: r.cle, p_minutes: r.minutes })),
    );
    return comptes.some((c, i) => typeof c.data === "number" && c.data >= regles[i].max);
  } catch {
    return false;
  }
}

export async function noterTentatives(supabase: SupabaseClient, cles: string[]) {
  try {
    await Promise.all(cles.map((cle) => supabase.rpc("noter_tentative", { p_cle: cle })));
  } catch {
    // sans effet sur la réponse à l'utilisateur
  }
}

// Mot de passe déjà apparu dans une fuite connue (Have I Been Pwned, k-anonymat :
// seuls les 5 premiers caractères du hachage SHA-1 quittent le serveur).
export async function motDePasseCompromis(motDePasse: string): Promise<boolean> {
  const sha1 = createHash("sha1").update(motDePasse).digest("hex").toUpperCase();
  const prefixe = sha1.slice(0, 5);
  const suffixe = sha1.slice(5);
  try {
    const rep = await fetch(`https://api.pwnedpasswords.com/range/${prefixe}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!rep.ok) return false;
    const texte = await rep.text();
    return texte.split("\n").some((ligne) => {
      const [s, n] = ligne.trim().split(":");
      return s === suffixe && Number(n) > 0;
    });
  } catch {
    return false;
  }
}
