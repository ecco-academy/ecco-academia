import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils/utils";
import type { OutlineModule } from "@/types/course";

/**
 * Número y título de un módulo, para la página del curso (con la duración) y el
 * menú de clases (`menu`). Solo usa <span> porque también va dentro de un botón.
 */
export function ModuleHeading({
  module,
  number,
  variant = "page",
}: {
  module: Pick<OutlineModule, "title" | "lessons">;
  /** Posición del módulo en el curso, desde 1. */
  number: number;
  /** `menu`: título más grande y pegado al número, sin duración. */
  variant?: "page" | "menu";
}) {
  const isMenu = variant === "menu";
  // Suma de las duraciones conocidas, en segundos.
  const durationS = module.lessons.reduce(
    (sum, l) => sum + (l.durationS ?? 0),
    0,
  );
  return (
    <span className="min-w-0 flex-1">
      <span
        className={cn(
          "flex items-center gap-2 text-sm",
          isMenu
            ? "leading-4 font-bold text-neutral-500"
            : "font-normal text-muted-foreground",
        )}
      >
        <span>Módulo {number}</span>
        {!isMenu && durationS > 0 && (
          <>
            <span aria-hidden>•</span>
            <span>{formatDuration(durationS)}</span>
          </>
        )}
      </span>
      <span
        className={cn(
          "block",
          isMenu
            ? "text-2xl leading-7 font-semibold text-heading"
            : "text-lg leading-snug font-semibold text-heading",
        )}
      >
        {module.title}
      </span>
    </span>
  );
}
