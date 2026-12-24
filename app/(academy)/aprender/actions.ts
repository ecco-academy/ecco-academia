"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { recordPlayback, setLessonCompleted } from "@/lib/server/progress";

const lessonIdSchema = z.string().uuid();
const positionSchema = z.number().finite().min(0);

/** Guarda por dónde va el alumno. Devuelve si la clase ya está completada. */
export async function savePlayback(
  lessonId: string,
  positionS: number,
): Promise<{ completed: boolean }> {
  const state = await recordPlayback(
    lessonIdSchema.parse(lessonId),
    positionSchema.parse(positionS),
  );
  return { completed: state.completedAt !== null };
}

/**
 * Completa la clase al terminar su vídeo y actualiza los checks. No hay forma de
 * marcarla a mano: solo la llama el reproductor.
 */
export async function completeLesson(lessonId: string): Promise<void> {
  await setLessonCompleted(lessonIdSchema.parse(lessonId), true);
  refresh();
}
