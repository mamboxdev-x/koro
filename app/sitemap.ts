import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const PAGES = ["/", "/besoin", "/repetiteurs", "/comment-ca-marche", "/a-propos", "/inscription", "/mentions-legales", "/confidentialite", "/cgu"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const maintenant = new Date();
  const fixes = PAGES.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: maintenant, priority: p === "/" ? 1 : 0.6 }));
  // Les fiches publiques des répétiteurs vérifiés (lecture anonyme, filtrée par la RLS).
  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false },
    });
    const { data } = await supabase.from("profils_repetiteurs").select("id, mis_a_jour").eq("publie", true).limit(5000);
    return [
      ...fixes,
      ...(data ?? []).map((r) => ({ url: `${SITE_URL}/repetiteurs/${r.id}`, lastModified: new Date(r.mis_a_jour), priority: 0.8 })),
    ];
  } catch {
    return fixes;
  }
}
