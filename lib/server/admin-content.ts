import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/server/auth";
import { getLessonNotes } from "@/lib/server/lesson-notes";
import type { ContentStatus } from "@/types/admin";
import type { CourseLevel } from "@/types/course";
import type { Database } from "@/types/database";

/** Lecturas de contenido para el panel: aquí sí entran los borradores. */

export type LessonRow = Database["public"]["Tables"]["lessons"]["Row"];
export type InstructorRow = Database["public"]["Tables"]["instructors"]["Row"];

const isUuid = (id: string) =>
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

const byPosition = (a: { position: number }, b: { position: number }) =>
  a.position - b.position;

export interface AdminCourseListItem {
  productId: string;
  title: string;
  slug: string;
  coverUrl: string | null;
  status: ContentStatus;
  isFeatured: boolean;
  price: { amountCents: number; currency: string } | null;
  publishedLessons: number;
  draftLessons: number;
}

export async function listAdminCourses(): Promise<AdminCourseListItem[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, title, slug, cover_url, status, is_featured, prices ( amount_cents, currency, is_active ), courses!inner ( lessons ( status ) )",
    )
    .eq("kind", "course")
    .order("created_at")
    .overrideTypes<
      {
        id: string;
        title: string;
        slug: string;
        cover_url: string | null;
        status: ContentStatus;
        is_featured: boolean;
        prices: {
          amount_cents: number;
          currency: string;
          is_active: boolean;
        }[];
        courses: { lessons: { status: ContentStatus }[] };
      }[],
      { merge: false }
    >();
  if (error)
    throw new Error(`No se pudieron cargar los cursos: ${error.message}`);

  return data.map((row) => {
    const price = row.prices.find((p) => p.is_active);
    const count = (status: ContentStatus) =>
      row.courses.lessons.filter((l) => l.status === status).length;
    return {
      productId: row.id,
      title: row.title,
      slug: row.slug,
      coverUrl: row.cover_url,
      status: row.status,
      isFeatured: row.is_featured,
      price: price
        ? { amountCents: price.amount_cents, currency: price.currency }
        : null,
      publishedLessons: count("published"),
      draftLessons: count("draft"),
    };
  });
}

export interface AdminLesson {
  id: string;
  title: string;
  position: number;
  status: ContentStatus;
  is_preview: boolean;
  duration_s: number | null;
  video_status: LessonRow["video_status"];
}

export interface AdminModule {
  id: string;
  title: string;
  description: string | null;
  position: number;
  lessons: AdminLesson[];
}

export interface AdminCourse {
  productId: string;
  courseId: string;
  title: string;
  slug: string;
  description: string | null;
  coverUrl: string | null;
  status: ContentStatus;
  isFeatured: boolean;
  price: { amountCents: number; currency: string } | null;
  shortDescription: string | null;
  level: CourseLevel | null;
  instructorId: string | null;
  trailerYoutubeId: string | null;
  learningOutcomes: string[];
  modules: AdminModule[];
}

/** Curso completo con sus borradores. null si no existe. */
export async function getAdminCourse(
  productId: string,
): Promise<AdminCourse | null> {
  await requireAdmin();
  if (!isUuid(productId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, title, slug, description, cover_url, status, is_featured,
       prices ( amount_cents, currency, is_active ),
       courses!inner (
         id, short_description, level, instructor_id, trailer_youtube_id, learning_outcomes,
         modules (
           id, title, description, position,
           lessons ( id, title, position, status, is_preview, duration_s, video_status )
         )
       )`,
    )
    .eq("id", productId)
    .overrideTypes<
      {
        id: string;
        title: string;
        slug: string;
        description: string | null;
        cover_url: string | null;
        status: ContentStatus;
        is_featured: boolean;
        prices: {
          amount_cents: number;
          currency: string;
          is_active: boolean;
        }[];
        courses: {
          id: string;
          short_description: string | null;
          level: CourseLevel | null;
          instructor_id: string | null;
          trailer_youtube_id: string | null;
          learning_outcomes: string[];
          modules: AdminModule[];
        };
      }[],
      { merge: false }
    >();
  if (error) throw new Error(`No se pudo cargar el curso: ${error.message}`);
  const row = data[0];
  if (!row) return null;

  const price = row.prices.find((p) => p.is_active);
  return {
    productId: row.id,
    courseId: row.courses.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    coverUrl: row.cover_url,
    status: row.status,
    isFeatured: row.is_featured,
    price: price
      ? { amountCents: price.amount_cents, currency: price.currency }
      : null,
    shortDescription: row.courses.short_description,
    level: row.courses.level,
    instructorId: row.courses.instructor_id,
    trailerYoutubeId: row.courses.trailer_youtube_id,
    learningOutcomes: row.courses.learning_outcomes,
    modules: row.courses.modules
      .map((m) => ({ ...m, lessons: m.lessons.toSorted(byPosition) }))
      .toSorted(byPosition),
  };
}

/** Clase para editar, con su texto (de la base de datos o de su archivo). */
export async function getAdminLesson(
  courseSlug: string,
  courseId: string,
  lessonId: string,
): Promise<{ lesson: LessonRow; notes: string } | null> {
  await requireAdmin();
  if (!isUuid(lessonId)) return null;
  const supabase = await createClient();
  const { data: lesson, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("id", lessonId)
    .eq("course_id", courseId)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar la clase: ${error.message}`);
  if (!lesson) return null;
  return {
    lesson,
    notes:
      lesson.content ?? (await getLessonNotes(courseSlug, lesson.title)) ?? "",
  };
}

export async function listInstructors(): Promise<InstructorRow[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("instructors")
    .select("*")
    .order("name");
  if (error)
    throw new Error(`No se pudieron cargar los instructores: ${error.message}`);
  return data;
}

export async function getInstructor(id: string): Promise<InstructorRow | null> {
  return (await listInstructors()).find((i) => i.id === id) ?? null;
}
