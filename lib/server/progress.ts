import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/server/auth";
import { applyManualCompletion, applyPlayback, type ProgressState } from "@/lib/server/progress-rules";

/**
 * Progreso del alumno. RLS garantiza que solo escribe en lecciones que puede
 * ver; aquí se aplica la regla del 90% y se guarda.
 */

export interface LessonProgress extends ProgressState {
  lessonId: string;
}

async function readState(userId: string, lessonId: string): Promise<ProgressState | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lesson_progress")
    .select("position_s, max_watched_s, completed_at")
    .eq("user_id", userId)
    .eq("lesson_id", lessonId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el progreso: ${error.message}`);
  return data ? { positionS: data.position_s, maxWatchedS: data.max_watched_s, completedAt: data.completed_at } : null;
}

async function writeState(userId: string, lessonId: string, state: ProgressState): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("lesson_progress").upsert({
    user_id: userId,
    lesson_id: lessonId,
    position_s: state.positionS,
    max_watched_s: state.maxWatchedS,
    completed_at: state.completedAt,
  });
  if (error) throw new Error(`No se pudo guardar el progreso: ${error.message}`);
}

/** Aviso periódico del reproductor (cada ~15 s, al pausar y al salir). */
export async function recordPlayback(lessonId: string, positionS: number): Promise<ProgressState> {
  const user = await requireUser("/home");
  const supabase = await createClient();
  const { data: lesson, error } = await supabase
    .from("lessons")
    .select("duration_s")
    .eq("id", lessonId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer la lección: ${error.message}`);
  if (!lesson) throw new Error("Lección no disponible");

  const next = applyPlayback(await readState(user.id, lessonId), {
    positionS,
    durationS: lesson.duration_s,
    now: new Date(),
  });
  await writeState(user.id, lessonId, next);
  return next;
}

/** Botón «marcar como completada» / «desmarcar». */
export async function setLessonCompleted(lessonId: string, completed: boolean): Promise<ProgressState> {
  const user = await requireUser("/home");
  const next = applyManualCompletion(await readState(user.id, lessonId), completed, new Date());
  await writeState(user.id, lessonId, next);
  return next;
}

/** Progreso del usuario actual en todas las lecciones de un curso. */
export const getCourseLessonProgress = cache(async (courseId: string): Promise<LessonProgress[]> => {
  const user = await requireUser("/home");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lesson_progress")
    .select("lesson_id, position_s, max_watched_s, completed_at, lessons!inner ( course_id )")
    .eq("user_id", user.id)
    .eq("lessons.course_id", courseId);
  if (error) throw new Error(`No se pudo leer el progreso: ${error.message}`);
  return data.map((r) => ({
    lessonId: r.lesson_id,
    positionS: r.position_s,
    maxWatchedS: r.max_watched_s,
    completedAt: r.completed_at,
  }));
});
