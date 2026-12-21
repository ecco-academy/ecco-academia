import Link from "next/link";
import { SquarePlay } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { formatDuration } from "@/lib/format";
import type { CourseDetail, OutlineLesson } from "@/types/course";

/** Suma de las duraciones conocidas del módulo, en segundos. */
const moduleDurationS = (lessons: OutlineLesson[]) =>
  lessons.reduce((sum, l) => sum + (l.durationS ?? 0), 0);

/** Segundos a minutos en texto: 417 → "7 minutos" (mínimo 1). */
const formatMinutes = (seconds: number) => {
  const min = Math.max(1, Math.round(seconds / 60));
  return `${min} ${min === 1 ? "minuto" : "minutos"}`;
};

/**
 * Temario público del curso: una tarjeta con un desplegable por módulo (todos
 * cerrados al cargar). Dentro: descripción y lista de clases con su
 * duración.
 */
export function CourseContent({
  course,
  lessonHref,
}: {
  course: Pick<CourseDetail, "modules">;
  /** A dónde lleva cada clase al hacer clic. */
  lessonHref: (lessonId: string) => string;
}) {
  return (
    <section aria-labelledby="modulos-del-curso" className="mt-8">
      <h2
        id="modulos-del-curso"
        className="mb-4 text-xl font-semibold text-heading"
      >
        Módulos del curso
      </h2>
      {course.modules.length === 0 ? (
        <p className="text-gray-base">El contenido se publicará pronto.</p>
      ) : (
        <Accordion
          type="multiple"
          className="rounded-lg border bg-card px-4 sm:px-8"
        >
          {course.modules.map((module, i) => (
            <AccordionItem key={module.id} value={module.id}>
              {/* Dentro de un botón solo caben <span>; el <h3> lo pone Radix. */}
              <AccordionTrigger className="group/trigger items-center py-6 hover:no-underline data-[state=open]:pb-3 [&>svg]:translate-y-0 [&>svg]:text-primary-dark">
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold text-heading">
                    {module.title}
                  </span>
                  <span className="mt-1 flex items-center gap-2 text-sm font-normal text-muted-foreground">
                    <span>Módulo {i + 1}</span>
                    {moduleDurationS(module.lessons) > 0 && (
                      <>
                        <span aria-hidden>•</span>
                        <span>
                          {formatDuration(moduleDurationS(module.lessons))}
                        </span>
                      </>
                    )}
                  </span>
                </span>
                <span className="-mr-2.5 hidden shrink-0 font-semibold text-primary-dark opacity-0 transition-opacity group-hover/trigger:opacity-100 group-focus-visible/trigger:opacity-100 sm:inline">
                  Detalles del módulo
                </span>
              </AccordionTrigger>

              <AccordionContent className="pb-8 text-gray-dark">
                {module.description && (
                  <p className="text-base leading-relaxed">
                    {module.description}
                  </p>
                )}

                <h4 className="mt-4 text-sm font-bold">Clases del módulo</h4>
                <ol className="mt-4 space-y-4">
                  {module.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={lessonHref(lesson.id)}
                        className="flex items-start gap-3 rounded transition-colors hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <SquarePlay
                          className="mt-0.5 size-5 shrink-0 text-primary-dark"
                          strokeWidth={1.5}
                          aria-hidden
                        />
                        <span>
                          {lesson.title}
                          {lesson.durationS != null && (
                            <>
                              <span className="mx-2" aria-hidden>
                                •
                              </span>
                              <span className="text-muted-foreground">
                                {formatMinutes(lesson.durationS)}
                              </span>
                            </>
                          )}
                          {lesson.isPreview && (
                            <span className="ml-2 inline-block rounded bg-primary px-1.5 text-[11px] leading-4 font-medium text-primary-foreground">
                              Gratis
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </section>
  );
}
