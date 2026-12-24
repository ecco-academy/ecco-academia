import { Sprout } from "lucide-react";

/** «Lo que aprenderás»: no se muestra si el curso no tiene la lista rellena. */
export function CourseOutcomes({ outcomes }: { outcomes: string[] }) {
  if (outcomes.length === 0) return null;

  return (
    <section aria-labelledby="lo-que-aprenderas" className="mt-8">
      <h2
        id="lo-que-aprenderas"
        className="mb-4 text-xl font-semibold text-heading"
      >
        Lo que aprenderás
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {outcomes.map((outcome) => (
          <li
            key={outcome}
            className="flex items-center gap-3 rounded-lg border bg-card p-4 text-gray-dark"
          >
            <Sprout
              className="size-5 shrink-0 text-primary-dark/80"
              strokeWidth={1.75}
              aria-hidden
            />
            {outcome}
          </li>
        ))}
      </ul>
    </section>
  );
}
