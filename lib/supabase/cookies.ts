// Attributs imposés à tous les cookies d'authentification Supabase :
// invisibles au JavaScript de la page, envoyés seulement en HTTPS en production.
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
