"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import {
  AdminError,
  adminAction,
  unwrap,
  uuid,
} from "@/lib/server/admin-action";
import { deleteMuxAsset, isMuxConfigured, mux } from "@/lib/server/mux";
import type { ActionResult } from "@/types/admin";

/*
 * Vídeo de una clase. Mientras mux_upload_id tiene valor, Mux está procesando
 * una subida; el vídeo anterior, si lo hay, se sigue viendo hasta que termina.
 */

const muxId = z.string().regex(/^[\w-]{1,255}$/, "Identificador no válido.");

function assertMux() {
  if (!isMuxConfigured())
    throw new AdminError("Faltan las claves de Mux en el servidor.");
}

/** Dirección a la que el navegador sube el archivo, sin pasar por la web. */
export async function startVideoUpload(
  lessonId: string,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    assertMux();
    const lesson = unwrap(
      await db
        .from("lessons")
        .select("id")
        .eq("id", uuid.parse(lessonId))
        .single(),
    );
    const upload = await mux().video.uploads.create({
      cors_origin: (await headers()).get("origin") ?? "",
      new_asset_settings: {
        playback_policies: ["signed"],
        video_quality: "basic",
        passthrough: lesson.id,
      },
    });
    if (!upload.url) throw new Error("Mux no devolvió dirección de subida.");
    return { upload: { id: upload.id, url: upload.url } };
  });
}

/** El archivo ya está en Mux: se apunta para seguir su proceso. */
export async function finishVideoUpload(
  lessonId: string,
  uploadId: string,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    unwrap(
      await db
        .from("lessons")
        .update({ mux_upload_id: muxId.parse(uploadId) })
        .eq("id", uuid.parse(lessonId))
        .select("id")
        .single(),
    );
  });
}

/** Pregunta a Mux si el vídeo ya está listo y, si lo está, lo guarda. */
export async function syncVideo(lessonId: string): Promise<ActionResult> {
  return adminAction(async (db) => {
    assertMux();
    const id = uuid.parse(lessonId);
    const lesson = unwrap(
      await db
        .from("lessons")
        .select("mux_upload_id, mux_asset_id, mux_playback_id")
        .eq("id", id)
        .single(),
    );
    const uploadId = lesson.mux_upload_id;
    if (!uploadId) return;

    const upload = await mux().video.uploads.retrieve(uploadId);
    if (upload.status === "waiting") return;
    const asset = upload.asset_id
      ? await mux().video.assets.retrieve(upload.asset_id)
      : null;
    if (asset?.status === "preparing") return;

    const playbackId = asset?.playback_ids?.find(
      (p) => p.policy === "signed",
    )?.id;
    const isReady =
      asset?.status === "ready" && asset.passthrough === id && playbackId;

    // El filtro por subida evita pisar otra más nueva hecha a la vez.
    const saved = unwrap(
      await db
        .from("lessons")
        .update(
          isReady
            ? {
                mux_upload_id: null,
                mux_asset_id: asset.id,
                mux_playback_id: playbackId,
                video_status: "ready",
                ...(asset.duration && {
                  duration_s: Math.round(asset.duration),
                }),
              }
            : {
                mux_upload_id: null,
                video_status: lesson.mux_playback_id ? "ready" : "errored",
              },
        )
        .eq("id", id)
        .eq("mux_upload_id", uploadId)
        .select("id"),
    );
    if (saved.length === 0) return;

    if (!isReady) {
      // Al lanzar un error, adminAction no actualiza la página.
      refresh();
      throw new AdminError(
        "Mux no pudo procesar el vídeo. Prueba a subirlo otra vez o con otro archivo.",
      );
    }
    if (lesson.mux_asset_id !== asset.id)
      await deleteMuxAsset(lesson.mux_asset_id);
  });
}

export async function removeVideo(lessonId: string): Promise<ActionResult> {
  return adminAction(async (db) => {
    assertMux();
    const id = uuid.parse(lessonId);
    const { mux_asset_id } = unwrap(
      await db.from("lessons").select("mux_asset_id").eq("id", id).single(),
    );
    unwrap(
      await db
        .from("lessons")
        .update({
          mux_upload_id: null,
          mux_asset_id: null,
          mux_playback_id: null,
          video_status: "waiting",
        })
        .eq("id", id)
        .select("id")
        .single(),
    );
    await deleteMuxAsset(mux_asset_id);
    return { message: "Vídeo quitado." };
  });
}
