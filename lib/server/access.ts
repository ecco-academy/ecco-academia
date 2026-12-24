import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/server/auth";

/**
 * ¿Puede el usuario actual ver este producto? Delega en la función SQL
 * has_access(), la misma que usan las políticas RLS: una sola regla.
 */
export const hasAccess = cache(async (productId: string): Promise<boolean> => {
  const user = await getSessionUser();
  if (!user) return false;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("has_access", { p_product: productId });
  if (error) throw new Error(`No se pudo comprobar el acceso: ${error.message}`);
  return data === true;
});

export interface MyCourse {
  productId: string;
  courseId: string;
  slug: string;
  title: string;
  coverUrl: string | null;
  percent: number;
  completedLessons: number;
  totalLessons: number;
  endsAt: string | null;
}

/** Cursos a los que el usuario actual tiene acceso vigente, con su avance. */
export async function getMyCourses(): Promise<MyCourse[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createClient();

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("entitlements")
    .select("product_id, ends_at, products!inner ( slug, title, cover_url, kind, courses!inner ( id ) )")
    .eq("user_id", user.id)
    .is("revoked_at", null)
    .lte("starts_at", now)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .overrideTypes<
      {
        product_id: string;
        ends_at: string | null;
        products: { slug: string; title: string; cover_url: string | null; kind: string; courses: { id: string } };
      }[],
      { merge: false }
    >();
  if (error) throw new Error(`No se pudieron cargar tus cursos: ${error.message}`);
  if (data.length === 0) return [];

  const courseIds = data.map((e) => e.products.courses.id);
  const { data: progress, error: pErr } = await supabase
    .from("course_progress")
    .select("course_id, percent, completed_lessons, total_lessons")
    .eq("user_id", user.id)
    .in("course_id", courseIds);
  if (pErr) throw new Error(`No se pudo cargar el progreso: ${pErr.message}`);
  const byCourse = new Map(progress.map((p) => [p.course_id, p]));

  return data.map((e) => {
    const p = byCourse.get(e.products.courses.id);
    return {
      productId: e.product_id,
      courseId: e.products.courses.id,
      slug: e.products.slug,
      title: e.products.title,
      coverUrl: e.products.cover_url,
      percent: p?.percent ?? 0,
      completedLessons: p?.completed_lessons ?? 0,
      totalLessons: p?.total_lessons ?? 0,
      endsAt: e.ends_at,
    };
  });
}
