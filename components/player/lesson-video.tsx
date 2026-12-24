"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clapperboard } from "lucide-react";
import { completeLesson, savePlayback } from "@/app/(academy)/aprender/actions";

const SAVE_EVERY_S = 15;

/**
 * Reproductor de la clase. Retoma donde se quedó el alumno y guarda el avance
 * cada 15 s de vídeo, al pausar y al salir. Al terminar, completa la clase
 * y pasa a la siguiente.
 */
export function LessonVideo({
  lessonId,
  title,
  src,
  startAtS,
  completed,
  nextHref,
}: {
  lessonId: string;
  title: string;
  src: string | null;
  startAtS: number;
  completed: boolean;
  /** Clase siguiente; null en la última. */
  nextHref: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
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

  // El vídeo puede haber cargado antes de que React escuche sus eventos.
  const resume = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.currentTime > 0) return;
    if (startAtS > 0 && startAtS < video.duration - 5) {
      video.currentTime = startAtS;
    }
  }, [startAtS]);
  useEffect(() => {
    if (videoRef.current && videoRef.current.readyState >= 1) resume();
  }, [resume]);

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

  if (!src) {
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
      <video
        ref={videoRef}
        src={src}
        aria-label={title}
        controls
        controlsList="nodownload"
        playsInline
        preload="metadata"
        className="aspect-video w-full bg-black lg:rounded-lg"
        onLoadedMetadata={resume}
        onTimeUpdate={(e) => {
          const now = e.currentTarget.currentTime;
          lastSeenS.current = now;
          if (Math.abs(now - lastSavedS.current) >= SAVE_EVERY_S) void save();
        }}
        onPause={(e) => {
          // Al llegar al final también salta "pause"; de eso se ocupa onEnded.
          if (!e.currentTarget.ended) void save();
        }}
        onEnded={handleEnded}
      />
      {failed && (
        <p role="alert" className="mt-2 px-4 text-sm text-destructive">
          No se pudo guardar la clase como completada. Vuelve a reproducir el
          final del vídeo.
        </p>
      )}
    </>
  );
}
