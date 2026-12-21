import { Check } from "lucide-react";

/** «Qué vas a aprender»: no se muestra si el curso no tiene la lista rellena. */
export function CourseOutcomes({ outcomes }: { outcomes: string[] }) {
  if (outcomes.length === 0) return null;

  return (
    <section aria-labelledby="que-vas-a-aprender" className="mt-8">
      <h2
        id="que-vas-a-aprender"
        className="mb-4 text-xl font-semibold text-heading"
      >
        Qué vas a aprender en este curso
      </h2>
      <ul className="grid gap-x-8 gap-y-4 rounded-lg border bg-card px-4 py-6 sm:grid-cols-2 sm:px-8">
        {outcomes.map((outcome) => (
          <li key={outcome} className="flex items-start gap-3 text-gray-dark">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary-dark/80">
              <Check className="size-4" strokeWidth={1.75} aria-hidden />
            </span>
            {outcome}
          </li>
        ))}
      </ul>
    </section>
  );
}
