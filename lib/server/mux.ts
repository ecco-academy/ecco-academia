import "server-only";
import Mux from "@mux/mux-node";
import type { LessonVideoSource } from "@/types/course";

/** Margen sobre la duración para pausar y volver sin que caduque el enlace. */
const TOKEN_MARGIN_S = 6 * 60 * 60;

/** Las cuatro claves de Mux: dos para subir y dos para firmar la reproducción. */
export function isMuxConfigured(): boolean {
  return Boolean(
    process.env.MUX_TOKEN_ID &&
    process.env.MUX_TOKEN_SECRET &&
    process.env.MUX_SIGNING_KEY &&
    process.env.MUX_PRIVATE_KEY,
  );
}

/** Cliente de Mux. Lee las claves del entorno. */
export const mux = () => new Mux();

/**
 * Enlace firmado y temporal de un vídeo. Llamar solo después de comprobar que
 * el usuario puede ver la clase: quien tenga el enlace puede reproducirlo.
 */
export async function signedVideo(
  playbackId: string,
  durationS: number | null,
): Promise<LessonVideoSource> {
  const tokens = await mux().jwt.signPlaybackId(playbackId, {
    type: ["video", "thumbnail", "storyboard"],
    expiration: `${(durationS ?? 0) + TOKEN_MARGIN_S}s`,
  });
  return {
    type: "mux",
    playbackId,
    tokens: {
      playback: tokens["playback-token"],
      thumbnail: tokens["thumbnail-token"],
      storyboard: tokens["storyboard-token"],
    },
  };
}

/** Borra un vídeo de Mux. Si falla solo queda ocupando sitio: no se interrumpe. */
export async function deleteMuxAsset(assetId: string | null): Promise<void> {
  if (!assetId || !isMuxConfigured()) return;
  try {
    await mux().video.assets.delete(assetId);
  } catch (error) {
    console.error(`No se pudo borrar el vídeo ${assetId} de Mux:`, error);
  }
}
