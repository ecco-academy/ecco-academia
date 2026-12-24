import Link from "next/link";
import { FreeBadge } from "@/components/free-badge";
import { LessonStatus } from "@/components/lesson-status";
import { ModuleHeading } from "@/components/module-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { CourseDetail, OutlineLesson } from "@/types/course";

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
  completedIds,
  canWatchAll,
}: {
  course: Pick<CourseDetail, "modules">;
  /** A dónde lleva cada clase al hacer clic. */
  lessonHref: (lesson: OutlineLesson) => string;
  completedIds: string[];
  /** Sin acceso al curso solo se abren las clases de muestra. */
  canWatchAll: boolean;
}) {
  const done = new Set(completedIds);

  return (
    <section aria-labelledby="modulos-del-curso" className="mt-8">
      <h2
        id="modulos-del-curso"
        className="mb-4 text-xl font-semibold text-heading"
      >
        Contenido del curso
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
                <ModuleHeading module={module} number={i + 1} />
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
                        href={lessonHref(lesson)}
                        className="flex items-start gap-3 rounded transition-colors hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <LessonStatus
                          isDone={done.has(lesson.id)}
                          isLocked={!canWatchAll && !lesson.isPreview}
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
                          {!canWatchAll && lesson.isPreview && <FreeBadge />}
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
