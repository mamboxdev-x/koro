// Affiché instantanément au clic sur un lien, le temps que la page arrive.
export default function Chargement() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 pt-10" aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div className="h-4 w-32 rounded-full bg-ligne motion-safe:animate-pulse" />
      <div className="space-y-3">
        <div className="h-9 w-4/5 rounded-xl bg-ligne motion-safe:animate-pulse" />
        <div className="h-9 w-3/5 rounded-xl bg-ligne motion-safe:animate-pulse" />
      </div>
      <div className="space-y-3 rounded-xl border-2 border-ligne bg-white p-6">
        <div className="h-4 w-full rounded-full bg-ligne/70 motion-safe:animate-pulse" />
        <div className="h-4 w-11/12 rounded-full bg-ligne/70 motion-safe:animate-pulse" />
        <div className="h-4 w-2/3 rounded-full bg-ligne/70 motion-safe:animate-pulse" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-28 rounded-xl bg-ligne/60 motion-safe:animate-pulse" />
        <div className="h-28 rounded-xl bg-ligne/60 motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
