import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface LessonContent {
  description: string | null;
  /** Texto en Markdown guardado desde el panel; null si aún usa su archivo. */
  notes: string | null;
  /** URL del vídeo, o null si la clase aún no lo tiene. */
  videoUrl: string | null;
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
    // PENDIENTE (Mux): aquí irá la URL firmada a partir de mux_playback_id.
    // Mientras, en local se usa un vídeo de muestra para probar el reproductor.
    videoUrl:
      process.env.NODE_ENV === "development" ? "/clase-ejemplo.mp4" : null,
  };
}
