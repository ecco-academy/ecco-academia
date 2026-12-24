import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type {
  CourseDetail,
  CourseSummary,
  OutlineModule,
} from "@/types/course";

/**
 * Catálogo público. RLS ya filtra lo no publicado; aun así se filtra por
 * status para que el admin (que ve borradores) vea lo mismo que un visitante.
 */

// `*` en courses: así la web sigue funcionando si se despliega antes que la
// migración que añade learning_outcomes.
const PRODUCT_WITH_COURSE = `
  id, slug, title, description, cover_url,
  prices ( amount_cents, currency, is_active ),
  courses!inner (
    *,
    instructors ( name, bio, description, avatar_url )
  )
` as const;

type ProductRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  prices: { amount_cents: number; currency: string; is_active: boolean }[];
  courses: {
    id: string;
    short_description: string | null;
    level: CourseSummary["level"];
    trailer_youtube_id: string | null;
    learning_outcomes?: string[];
    instructors: {
      name: string;
      bio: string | null;
      description: string | null;
      avatar_url: string | null;
    } | null;
  };
};

function toSummary(row: ProductRow): CourseSummary {
  const price = row.prices.find((p) => p.is_active) ?? null;
  const instructor = row.courses.instructors;
  return {
    productId: row.id,
    courseId: row.courses.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    shortDescription: row.courses.short_description,
    coverUrl: row.cover_url,
    level: row.courses.level,
    trailerYoutubeId: row.courses.trailer_youtube_id,
    learningOutcomes: row.courses.learning_outcomes ?? [],
    instructor: instructor
      ? {
          name: instructor.name,
          bio: instructor.bio,
          description: instructor.description,
          avatarUrl: instructor.avatar_url,
        }
      : null,
    price: price
      ? { amountCents: price.amount_cents, currency: price.currency }
      : null,
  };
}

/** Cursos destacados para la home. */
export async function getFeaturedCourses(): Promise<CourseSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_WITH_COURSE)
    .eq("kind", "course")
    .eq("status", "published")
    .eq("is_featured", true)
    .order("created_at", { ascending: true })
    .overrideTypes<ProductRow[], { merge: false }>();

  if (error)
    throw new Error(`No se pudieron cargar los cursos: ${error.message}`);
  return data.map(toSummary);
}

/**
 * Ficha completa de un curso publicado, con su temario. null si no existe.
 * Se consulta una vez por petición aunque la pidan el layout y la página.
 */
export const getCourseBySlug = cache(
  async (slug: string): Promise<CourseDetail | null> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_WITH_COURSE)
      .eq("kind", "course")
      .eq("status", "published")
      .eq("slug", slug)
      .overrideTypes<ProductRow[], { merge: false }>();

    if (error) throw new Error(`No se pudo cargar el curso: ${error.message}`);
    const row = data[0];
    if (!row) return null;

    const summary = toSummary(row);
    const modules = await getOutline(summary.courseId);
    const lessons = modules.flatMap((m) => m.lessons);
    const known = lessons.filter((l) => l.durationS != null);

    return {
      ...summary,
      modules,
      lessonsCount: lessons.length,
      totalDurationS: known.length
        ? known.reduce((sum, l) => sum + (l.durationS ?? 0), 0)
        : null,
    };
  },
);

/** Temario público (vista course_outline: sin ids de video). */
async function getOutline(courseId: string): Promise<OutlineModule[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("course_outline")
    .select(
      "module_id, module_title, module_position, lesson_id, lesson_title, lesson_position, duration_s, is_preview, module_description",
    )
    .eq("course_id", courseId)
    .order("module_position")
    .order("lesson_position");

  if (error) throw new Error(`No se pudo cargar el temario: ${error.message}`);

  const modules = new Map<string, OutlineModule>();
  for (const row of data) {
    let mod = modules.get(row.module_id);
    if (!mod) {
      mod = {
        id: row.module_id,
        title: row.module_title,
        description: row.module_description,
        position: row.module_position,
        lessons: [],
      };
      modules.set(row.module_id, mod);
    }
    mod.lessons.push({
      id: row.lesson_id,
      title: row.lesson_title,
      position: row.lesson_position,
      durationS: row.duration_s,
      isPreview: row.is_preview,
    });
  }
  return [...modules.values()];
}
