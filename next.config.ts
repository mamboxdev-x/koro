import type { NextConfig } from "next";

const SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
// La classe vidéo se connecte au serveur LiveKit (wss://…livekit.cloud) et à ses relais.
const LIVEKIT = process.env.NEXT_PUBLIC_LIVEKIT_URL ?? "";
const LIVEKIT_HTTP = LIVEKIT.replace(/^ws/, "http"); // la connexion vérifie aussi le serveur en HTTP(S)

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  `connect-src 'self' ${SUPABASE} ${LIVEKIT} ${LIVEKIT_HTTP} wss://*.livekit.cloud https://*.livekit.cloud`,
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Caméra, micro et partage d'écran autorisés pour la classe, sur le site lui-même uniquement.
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
