"use client";

import { useEffect, useRef, useState } from "react";
import { Film, Loader2, Trash2, UploadCloud } from "lucide-react";
import * as UpChunk from "@mux/upchunk";
import {
  finishVideoUpload,
  removeVideo,
  startVideoUpload,
  syncVideo,
} from "@/app/admin/contenido/video-actions";
import { ActionButton } from "@/components/admin/action-button";
import { Button } from "@/components/ui/button";
import { formatTimecode } from "@/lib/format";
import { cn } from "@/lib/utils/utils";

const POLL_MS = 5000;
const OFFLINE = "No hay conexión con el servidor. Vuelve a intentarlo.";

/**
 * Vídeo de la clase: arrastrar o elegir un archivo, ver cómo sube y esperar a
 * que Mux lo procese. El archivo va del navegador a Mux, por trozos.
 */
export function VideoPanel({
  lessonId,
  enabled,
  hasVideo,
  isProcessing,
  hasFailed,
  durationS,
}: {
  lessonId: string;
  /** false mientras falten las claves de Mux. */
  enabled: boolean;
  hasVideo: boolean;
  isProcessing: boolean;
  hasFailed: boolean;
  durationS: number | null;
}) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useRef<UpChunk.UpChunk | null>(null);
  /** Porcentaje subido; null si no se está subiendo nada. */
  const [progress, setProgress] = useState<number | null>(null);
  const [isOver, setIsOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isUploading = progress !== null;

  // Avisa antes de cerrar la pestaña a mitad de una subida.
  useEffect(() => {
    if (!isUploading) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isUploading]);
  useEffect(() => () => upload.current?.abort(), []);

  // Mientras Mux procesa, se le pregunta cada pocos segundos. Al volver más
  // tarde a la página también se comprueba.
  useEffect(() => {
    if (!enabled || !isProcessing) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const check = async () => {
      try {
        const result = await syncVideo(lessonId);
        if (!stopped) setError(result.ok ? null : result.error);
      } catch {
        if (!stopped) setError(OFFLINE);
      }
      if (!stopped) timer = setTimeout(check, POLL_MS);
    };
    void check();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [enabled, isProcessing, lessonId]);

  const fail = (message: string) => {
    upload.current = null;
    setProgress(null);
    setError(message);
  };

  const start = async (file: File) => {
    if (!file.type.startsWith("video/"))
      return setError("Elige un archivo de vídeo, por ejemplo MP4 o MOV.");
    setError(null);
    setProgress(0);
    try {
      const result = await startVideoUpload(lessonId);
      if (!result.ok) return fail(result.error);
      const target = result.upload!;
      const task = UpChunk.createUpload({
        endpoint: target.url,
        file,
        dynamicChunkSize: true,
      });
      upload.current = task;
      task.on("progress", (event) => setProgress(Math.floor(event.detail)));
      task.on("error", (event) => {
        console.error("Subida de vídeo:", event.detail);
        fail("La subida se ha interrumpido. Vuelve a intentarlo.");
      });
      task.on("success", async () => {
        try {
          const saved = await finishVideoUpload(lessonId, target.id);
          if (!saved.ok) return fail(saved.error);
          upload.current = null;
          setProgress(null);
        } catch {
          fail(OFFLINE);
        }
      });
    } catch {
      fail(OFFLINE);
    }
  };

  const cancel = () => {
    upload.current?.abort();
    upload.current = null;
    setProgress(null);
  };

  const pick = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={!enabled}
      onClick={() => input.current?.click()}
    >
      {hasVideo ? "Cambiar vídeo" : "Elegir vídeo"}
    </Button>
  );

  return (
    <div className="space-y-3">
      {isUploading ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-heading">
              Subiendo… {progress}%
              <span className="block text-gray-base">
                No cierres esta página hasta que termine.
              </span>
            </span>
            <Button type="button" variant="outline" size="sm" onClick={cancel}>
              Cancelar
            </Button>
          </div>
          <div
            role="progressbar"
            aria-label="Subida del vídeo"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 overflow-hidden rounded-full bg-neutral-200"
          >
            <div
              className="h-full rounded-full bg-neutral-800 transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : isProcessing ? (
        <div className="flex items-center gap-3 text-sm">
          <Loader2
            className="size-5 shrink-0 animate-spin text-gray-base motion-reduce:animate-none"
            aria-hidden
          />
          <span role="status" className="text-heading">
            Procesando el vídeo…
            <span className="block text-gray-base">
              Suele tardar unos minutos. Puedes salir de esta página
              {hasVideo && "; hasta entonces se ve el vídeo anterior"}.
            </span>
          </span>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (enabled) setIsOver(true);
          }}
          onDragLeave={() => setIsOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsOver(false);
            const file = event.dataTransfer.files[0];
            if (enabled && file) void start(file);
          }}
          className={cn(
            "rounded-md border border-dashed p-4 transition-colors",
            isOver && "border-neutral-500 bg-neutral-50",
          )}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            {hasVideo ? (
              <Film className="size-5 text-gray-base" aria-hidden />
            ) : (
              <UploadCloud className="size-5 text-gray-base" aria-hidden />
            )}
            <p className="min-w-48 flex-1 text-sm text-heading">
              {hasVideo
                ? `Vídeo listo${durationS === null ? "" : ` · ${formatTimecode(durationS)}`}`
                : hasFailed
                  ? "El último vídeo no se pudo procesar"
                  : "Esta clase aún no tiene vídeo"}
              <span className="block text-gray-base">
                {enabled
                  ? "Arrastra aquí un archivo o elígelo. MP4 o MOV, mejor en 1080p."
                  : "La subida se activará al añadir las claves de Mux."}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {pick}
              {hasVideo && enabled && (
                <ActionButton
                  action={removeVideo.bind(null, lessonId)}
                  confirm={{
                    title: "¿Quitar el vídeo de esta clase?",
                    description:
                      "Se borra también de Mux y no se puede deshacer.",
                    label: "Quitar vídeo",
                  }}
                  className="text-destructive"
                >
                  <Trash2 aria-hidden />
                  Quitar
                </ActionButton>
              )}
            </div>
          </div>
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept="video/*"
        aria-label="Vídeo de la clase"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void start(file);
        }}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
