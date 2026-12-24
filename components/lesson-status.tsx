import { Check, Play } from "lucide-react";
import { cn } from "@/lib/utils/utils";

/** Círculo de estado: play (la actual), check o vacío (pendiente o bloqueada). */
export function LessonStatus({
  isActive = false,
  isDone,
  isLocked,
}: {
  isActive?: boolean;
  isDone: boolean;
  isLocked: boolean;
}) {
  const label = isLocked ? "Bloqueada" : isDone ? "Completada" : "Pendiente";
  const isFilled = isActive || isDone;
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full",
        isFilled
          ? "bg-primary-dark text-white"
          : "border-2 border-neutral-300",
      )}
    >
      {isActive ? (
        <Play className="ml-px size-2.5 fill-current" aria-hidden />
      ) : isDone ? (
        <Check className="size-3" strokeWidth={3.5} aria-hidden />
      ) : null}
    </span>
  );
}
