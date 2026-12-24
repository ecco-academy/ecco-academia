import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatTimecode } from "@/lib/format";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Franja de color pegada al vídeo, algo más estrecha que él: título y datos de
 * la clase y una flecha a la siguiente, que al pasar el ratón muestra cuál es.
 */
export function LessonHeader({
  courseTitle,
  title,
  number,
  total,
  moduleNumber,
  moduleTitle,
  durationS,
  next,
}: {
  courseTitle: string;
  title: string;
  /** Posición de la clase en todo el curso, desde 1. */
  number: number;
  total: number;
  moduleNumber: number;
  moduleTitle: string;
  durationS: number | null;
  /** Clase siguiente; null en la última. */
  next: { href: string; title: string } | null;
}) {
  return (
    <header className="relative bg-primary-mid px-14 py-8 text-center text-white lg:mx-auto lg:w-[94%] lg:rounded-b-xl lg:px-20 lg:py-10">
      <p className="mx-auto w-fit rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold tracking-wide uppercase">
        {courseTitle}
      </p>
      <p className="mt-2 text-white/90">
        Módulo {pad(moduleNumber)} · {moduleTitle}
      </p>
      <h1 className="mt-1 text-2xl leading-tight font-bold lg:text-3xl">
        {pad(number)}. {title}
      </h1>
      <p className="mt-3 text-white/90">
        Clase {number} de {total}
        {durationS != null && (
          <>
            <span className="mx-2.5 text-white/50" aria-hidden>
              ·
            </span>
            {formatTimecode(durationS)}
          </>
        )}
      </p>

      {next && (
        <Link
          href={next.href}
          aria-label={`Siguiente clase: ${next.title}`}
          className="group absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white lg:right-6"
        >
          {/* No recibe el ratón: solo se despliega al pasar por la flecha. */}
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-0 w-max max-w-80 translate-x-2 -translate-y-1/2 rounded-lg bg-primary-deep py-2.5 pr-12 pl-5 text-right leading-tight opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
          >
            <span className="block text-sm">{pad(number + 1)}.</span>
            <span className="block font-bold">{next.title}</span>
          </span>
          <ChevronRight
            className="relative size-5"
            strokeWidth={3}
            aria-hidden
          />
        </Link>
      )}
    </header>
  );
}
