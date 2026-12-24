"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Menu } from "lucide-react";
import { FreeBadge } from "@/components/free-badge";
import { LessonStatus } from "@/components/lesson-status";
import { ModuleHeading } from "@/components/module-heading";
import { formatDuration, formatTimecode } from "@/lib/format";
import { cn } from "@/lib/utils/utils";
import type { OutlineModule } from "@/types/course";

/**
 * Menú de clases: panel flotante que se despliega desde la izquierda por encima
 * del vídeo. Cerrado, solo asoma el botón. Las completadas llevan un check.
 */
export function LessonSidebar({
  slug,
  courseTitle,
  modules,
  completedIds,
  canWatchAll,
}: {
  slug: string;
  courseTitle: string;
  modules: OutlineModule[];
  completedIds: string[];
  /** Sin acceso al curso solo se abren las clases de muestra. */
  canWatchAll: boolean;
}) {
  const { lessonId } = useParams<{ lessonId?: string }>();

  const done = new Set(completedIds);
  const lessons = modules.flatMap((m) => m.lessons);
  const totalS = lessons.reduce((sum, l) => sum + (l.durationS ?? 0), 0);
  // Las clases se numeran seguidas en todo el curso, no por módulo.
  const numberOf = new Map(lessons.map((l, i) => [l.id, i + 1]));

  const [isOpen, setIsOpen] = useState(false);
  // Incluye el botón, que así no cuenta como clic fuera.
  const asideRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    panelRef.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "center" });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!asideRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  return (
    <aside
      ref={asideRef}
      aria-label="Clases del curso"
      className={cn(
        "fixed top-16 bottom-2 left-2 z-40 w-[min(28rem,calc(100vw-4.5rem))] transition-transform duration-300 motion-reduce:transition-none",
        // 0.5rem: el margen izquierdo, para que el botón quede pegado al borde.
        !isOpen && "-translate-x-[calc(100%+0.5rem)]",
      )}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="menu-de-clases"
        aria-label={
          isOpen ? "Cerrar el menú de clases" : "Abrir el menú de clases"
        }
        className="absolute top-3 left-full flex size-11 cursor-pointer items-center justify-center rounded-r-lg bg-white text-primary-deep shadow-lg ring-1 ring-black/5 transition-colors outline-none hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-ring"
      >
        {isOpen ? (
          <ArrowLeft className="size-5" aria-hidden />
        ) : (
          <Menu className="size-5" aria-hidden />
        )}
      </button>

      <div
        id="menu-de-clases"
        ref={panelRef}
        // Cerrado queda fuera de la pantalla: tampoco debe recibir el foco.
        inert={!isOpen}
        className="flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-xl"
      >
        {/* La cabecera va dentro: se desplaza con la lista. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
          <div className="rounded-xl bg-primary-mid p-5 text-white">
            <p className="text-xs font-semibold tracking-widest text-white/80 uppercase">
              Curso
            </p>
            <p className="mt-0.5 text-2xl leading-snug font-bold">
              {courseTitle}
            </p>
            <p className="mt-1 text-sm text-white/80">
              {lessons.length} clases
              {totalS > 0 && ` · ${formatDuration(totalS)}`}
            </p>
          </div>

          <ol className="divide-y">
            {modules.map((module, i) => (
              <li key={module.id}>
                {/* pl-5.5: centra el anillo con los iconos de las clases de abajo. */}
                <div className="flex items-center gap-2.5 pt-5 pr-6 pb-2 pl-5.5">
                  <ProgressRing
                    percent={toPercent(
                      module.lessons.filter((l) => done.has(l.id)).length,
                      module.lessons.length,
                    )}
                  />
                  <ModuleHeading
                    module={module}
                    number={i + 1}
                    variant="menu"
                  />
                </div>
                <div className="pr-3 pb-4 pl-5">
                  <ol>
                    {module.lessons.map((lesson) => {
                      const isActive = lesson.id === lessonId;
                      const isLocked = !canWatchAll && !lesson.isPreview;
                      return (
                        <li key={lesson.id}>
                          <Link
                            href={
                              isLocked
                                ? `/courses/${slug}/payment`
                                : `/aprender/${slug}/${lesson.id}`
                            }
                            aria-current={isActive ? "page" : undefined}
                            onClick={() => setIsOpen(false)}
                            className={cn(
                              "flex items-center gap-5 rounded-lg p-3 text-gray-dark transition-colors outline-none hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-ring",
                              isActive && "bg-neutral-100 hover:bg-neutral-100",
                            )}
                          >
                            <LessonStatus
                              isActive={isActive}
                              isDone={done.has(lesson.id)}
                              isLocked={isLocked}
                            />
                            <span
                              className={cn(
                                "min-w-0 flex-1 text-base leading-snug font-medium",
                                isActive && "text-black",
                              )}
                            >
                              {pad(numberOf.get(lesson.id) ?? 0)}.{" "}
                              {lesson.title}
                              {!canWatchAll && lesson.isPreview && (
                                <FreeBadge />
                              )}
                            </span>
                            {lesson.durationS != null && (
                              <span className="shrink-0 text-base leading-snug font-medium text-muted-foreground tabular-nums">
                                {formatTimecode(lesson.durationS)}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </aside>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

const toPercent = (done: number, total: number) =>
  total ? Math.round((done / total) * 100) : 0;

/** Anillo con el porcentaje completado del módulo. */
function ProgressRing({ percent }: { percent: number }) {
  return (
    <span
      role="img"
      aria-label={`${percent}% completado`}
      className="relative flex size-10 shrink-0 items-center justify-center text-xs font-bold text-primary-deep"
    >
      {/* pathLength=100: el trazo se mide directamente en porcentaje. */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        strokeWidth={4}
        className="absolute inset-0 -rotate-90"
        aria-hidden
      >
        <circle
          cx={20}
          cy={20}
          r={18}
          // Sin empezar, en gris.
          className={percent === 0 ? "stroke-neutral-200" : "stroke-primary/25"}
        />
        <circle
          cx={20}
          cy={20}
          r={18}
          pathLength={100}
          strokeDasharray={`${percent} 100`}
          className="stroke-primary-dark transition-[stroke-dasharray] duration-500"
        />
      </svg>
      {percent}
    </span>
  );
}
