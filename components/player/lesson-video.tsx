"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import MuxPlayer from "@mux/mux-player-react/lazy";
import { Clapperboard } from "lucide-react";
import { completeLesson, savePlayback } from "@/app/(academy)/aprender/actions";
import { Button } from "@/components/ui/button";
import type { LessonVideoSource } from "@/types/course";

const SAVE_EVERY_S = 15;

/** Lo que se usa del reproductor: igual en <video> y en el de Mux. */
type Playable = Pick<HTMLMediaElement, "currentTime" | "duration" | "ended">;

/**
 * Reproductor de la clase. Retoma donde se quedó el alumno y guarda el avance
 * cada 15 s de vídeo, al pausar y al salir. Al terminar, completa la clase
 * y pasa a la siguiente.
 */
export function LessonVideo({
  lessonId,
  title,
  source: latestSource,
  startAtS,
  completed,
  nextHref,
}: {
  lessonId: string;
  title: string;
  source: LessonVideoSource | null;
  startAtS: number;
  completed: boolean;
  /** Clase siguiente; null en la última. */
  nextHref: string | null;
}) {
  // Al guardar el avance la página se actualiza y llega otra firma: se mantiene
  // la primera, porque cambiarla reiniciaría el vídeo a mitad de la clase.
  const [source] = useState(latestSource);
  const [failed, setFailed] = useState(false);
  const [broken, setBroken] = useState(false);
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const muxRef = useRef<React.ComponentRef<typeof MuxPlayer>>(null);
  const lastSavedS = useRef(startAtS);
  const lastSeenS = useRef(startAtS);

  const save = useCallback(async () => {
    const position = Math.floor(lastSeenS.current);
    if (position === Math.floor(lastSavedS.current)) return;
    lastSavedS.current = position;
    try {
      const result = await savePlayback(lessonId, position);
      if (result.completed && !completed) router.refresh();
    } catch (error) {
      // Un aviso perdido no interrumpe el vídeo: el siguiente lo corrige.
      console.error("No se pudo guardar el avance:", error);
    }
  }, [lessonId, completed, router]);

  // Al salir de la clase o esconder la pestaña se guarda la última posición.
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void saveRef.current();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      void saveRef.current();
    };
  }, []);

  const resume = useCallback(
    (video: Playable) => {
      if (video.currentTime > 0) return;
      if (startAtS > 0 && startAtS < video.duration - 5) {
        video.currentTime = startAtS;
      }
    },
    [startAtS],
  );
  // El vídeo puede haber cargado antes de que React escuche sus eventos.
  useEffect(() => {
    const video = videoRef.current;
    if (video && video.readyState >= 1) resume(video);
  }, [resume]);

  const handleTime = (video: Playable) => {
    lastSeenS.current = video.currentTime;
    if (Math.abs(video.currentTime - lastSavedS.current) >= SAVE_EVERY_S)
      void save();
  };
  // Al llegar al final también salta "pause"; de eso se ocupa onEnded.
  const handlePause = (video: Playable) => {
    if (!video.ended) void save();
  };
  const handleEnded = async () => {
    setFailed(false);
    await save();
    try {
      if (!completed) await completeLesson(lessonId);
      if (nextHref) router.push(nextHref);
    } catch (error) {
      console.error("No se pudo completar la clase:", error);
      setFailed(true);
    }
  };

  if (!source) {
    return (
      <div className="aspect-video w-full lg:rounded-lg flex flex-col items-center justify-center gap-3 bg-primary/5 px-4 text-center text-gray-dark">
        <Clapperboard
          className="size-10 text-primary-dark"
          strokeWidth={1.5}
          aria-hidden
        />
        El vídeo de esta clase estará disponible muy pronto.
      </div>
    );
  }

  return (
    <>
      {broken ? (
        // Lo más habitual: la firma caducó con la página abierta muchas horas.
        <div
          role="alert"
          className="flex aspect-video w-full flex-col items-center justify-center gap-4 bg-black px-4 text-center text-white lg:rounded-lg"
        >
          No se pudo reproducir el vídeo.
          <Button onClick={() => window.location.reload()}>
            Volver a cargar
          </Button>
        </div>
      ) : source.type === "mux" ? (
        <MuxPlayer
          ref={muxRef}
          loading="page"
          playbackId={source.playbackId}
          tokens={source.tokens}
          title={title}
          metadata={{ video_id: lessonId, video_title: title }}
          disableCookies
          accentColor="var(--primary-dark)"
          className="block aspect-video w-full overflow-hidden bg-black lg:rounded-lg"
          onLoadedMetadata={() => muxRef.current && resume(muxRef.current)}
          onTimeUpdate={() => muxRef.current && handleTime(muxRef.current)}
          onPause={() => muxRef.current && handlePause(muxRef.current)}
          onEnded={handleEnded}
          onError={(e) => {
            console.error("Vídeo de Mux:", e);
            setBroken(true);
          }}
        />
      ) : (
        <video
          ref={videoRef}
          src={source.src}
          aria-label={title}
          controls
          controlsList="nodownload"
          playsInline
          preload="metadata"
          className="aspect-video w-full bg-black lg:rounded-lg"
          onLoadedMetadata={(e) => resume(e.currentTarget)}
          onTimeUpdate={(e) => handleTime(e.currentTarget)}
          onPause={(e) => handlePause(e.currentTarget)}
          onEnded={handleEnded}
        />
      )}
      {failed && (
        <p role="alert" className="mt-2 px-4 text-sm text-destructive">
          No se pudo guardar la clase como completada. Vuelve a reproducir el
          final del vídeo.
        </p>
      )}
    </>
  );
}
