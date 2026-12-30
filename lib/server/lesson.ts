import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isMuxConfigured, signedVideo } from "@/lib/server/mux";
import type { LessonVideoSource } from "@/types/course";

export interface LessonContent {
  description: string | null;
  /** Texto en Markdown guardado desde el panel; null si aún usa su archivo. */
  notes: string | null;
  /** null si la clase aún no tiene vídeo. */
  video: LessonVideoSource | null;
}

/** Contenido de una clase. null si el usuario no puede verla (lo decide RLS). */
export async function getLessonContent(
  lessonId: string,
): Promise<LessonContent | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lessons")
    // `*`: así funciona aunque falte la migración que añade content.
    .select("*")
    .eq("id", lessonId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar la clase: ${error.message}`);
  if (!data) return null;

  return {
    description: data.description,
    notes: data.content ?? null,
    video: await getVideo(data.mux_playback_id, data.duration_s),
  };
}

async function getVideo(
  playbackId: string | null,
  durationS: number | null,
): Promise<LessonVideoSource | null> {
  if (playbackId && isMuxConfigured())
    return signedVideo(playbackId, durationS);
  if (playbackId) console.error("Hay vídeo, pero faltan las claves de Mux.");
  // En local, un vídeo de muestra para probar el reproductor.
  return process.env.NODE_ENV === "development"
    ? { type: "file", src: "/clase-ejemplo.mp4" }
    : null;
}
