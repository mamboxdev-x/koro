// Questions fréquentes, en accordéon, décrites pour Google (FAQPage).
export type Question = { q: string; r: string };

export default function Faq({ titre, questions }: { titre: string; questions: Question[] }) {
  const donnees = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ q, r }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })),
  };
  return (
    <section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(donnees) }} />
      <h2 className="text-3xl">{titre}</h2>
      <div className="mt-6 divide-y-2 divide-ligne rounded-xl border-2 border-ligne bg-white">
        {questions.map(({ q, r }) => (
          <details key={q} className="group p-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-bold">
              <h3 className="text-lg">{q}</h3>
              <span aria-hidden className="text-2xl leading-none text-bic transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 leading-relaxed text-gris">{r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
