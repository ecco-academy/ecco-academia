/**
 * Reglas de progreso, sin base de datos: se prueban con tests unitarios.
 * Una lección se completa al ver el 90% de su duración, o a mano.
 */

export const COMPLETION_RATIO = 0.9;

export interface ProgressState {
  positionS: number;
  maxWatchedS: number;
  completedAt: string | null;
}

export interface PlaybackReport {
  /** Segundo en el que está el reproductor. */
  positionS: number;
  /** Duración de la lección; null si Mux aún no la conoce. */
  durationS: number | null;
  now: Date;
}

/** Estado nuevo tras un aviso del reproductor. Nunca descompleta una lección. */
export function applyPlayback(prev: ProgressState | null, report: PlaybackReport): ProgressState {
  const limit = report.durationS ?? Number.POSITIVE_INFINITY;
  const position = Math.max(0, Math.min(Math.floor(report.positionS), limit));
  const maxWatched = Math.max(prev?.maxWatchedS ?? 0, position);

  const reached =
    report.durationS != null && report.durationS > 0 && maxWatched >= report.durationS * COMPLETION_RATIO;

  return {
    // Si llegó al final, la próxima vez empieza desde el principio.
    positionS: report.durationS != null && position >= report.durationS - 5 ? 0 : position,
    maxWatchedS: maxWatched,
    completedAt: prev?.completedAt ?? (reached ? report.now.toISOString() : null),
  };
}

/** Marcar o desmarcar a mano. */
export function applyManualCompletion(
  prev: ProgressState | null,
  completed: boolean,
  now: Date,
): ProgressState {
  return {
    positionS: prev?.positionS ?? 0,
    maxWatchedS: prev?.maxWatchedS ?? 0,
    completedAt: completed ? (prev?.completedAt ?? now.toISOString()) : null,
  };
}
