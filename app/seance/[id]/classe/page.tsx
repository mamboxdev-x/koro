import { notFound } from "next/navigation";
import { Classe } from "@/components/Classe";
import { sessionObligatoire } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "En classe" };

export default async function PageClasse({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await sessionObligatoire(`/seance/${id}/classe`);
  const { data } = await supabase.from("seances").select("titre").eq("id", id).maybeSingle();
  if (!data) notFound();
  // La salle occupe tout l'écran, par-dessus l'en-tête du site.
  return (
    <div className="fixed inset-0 z-50">
      <Classe seanceId={id} titre={data.titre} retour={`/seance/${id}`} />
    </div>
  );
}
