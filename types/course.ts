import type { Database } from "@/types/database";

/** Tipos de la vista: lo que reciben las páginas y componentes, ya sin forma de BD. */

export type CourseLevel = Database["public"]["Enums"]["course_level"];

export interface Instructor {
  name: string;
  bio: string | null;
  description: string | null;
  avatarUrl: string | null;
}

export interface Price {
  amountCents: number;
  currency: string;
}

export interface CourseSummary {
  productId: string;
  courseId: string;
  slug: string;
  title: string;
  description: string | null;
  shortDescription: string | null;
  coverUrl: string | null;
  level: CourseLevel | null;
  /** Id del vídeo de presentación en YouTube. */
  trailerYoutubeId: string | null;
  /** Lo que se aprende en el curso, una frase por elemento. */
  learningOutcomes: string[];
  instructor: Instructor | null;
  price: Price | null;
}

export interface OutlineLesson {
  id: string;
  title: string;
  position: number;
  durationS: number | null;
  isPreview: boolean;
}

/** De dónde sale el vídeo de una clase. */
export type LessonVideoSource =
  | {
      type: "mux";
      playbackId: string;
      /** Firmas temporales: sin ellas Mux no sirve nada. */
      tokens: { playback?: string; thumbnail?: string; storyboard?: string };
    }
  /** Archivo de muestra, solo en desarrollo. */
  | { type: "file"; src: string };

export interface OutlineModule {
  id: string;
  title: string;
  description: string | null;
  position: number;
  lessons: OutlineLesson[];
}

export interface CourseDetail extends CourseSummary {
  modules: OutlineModule[];
  lessonsCount: number;
  /** Suma de las duraciones conocidas; null si ninguna lección tiene duración todavía. */
  totalDurationS: number | null;
}
