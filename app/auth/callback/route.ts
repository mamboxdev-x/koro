import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/securite";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"), "/");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  // Lien ouvert dans un autre navigateur que celui de l'inscription : Supabase a déjà
  // confirmé l'adresse, il reste juste à se connecter avec son mot de passe.
  if (searchParams.get("source") === "inscription" && !searchParams.get("error")) {
    return NextResponse.redirect(`${origin}/connexion?confirme=1&next=${encodeURIComponent(next)}`);
  }

  return NextResponse.redirect(`${origin}/connexion?erreur=lien&next=${encodeURIComponent(next)}`);
}
