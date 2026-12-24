import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/server/auth";

/**
 * Consultas del panel de administración. Cada función empieza con
 * requireAdmin(): el layout de /admin no protege server actions ni otras
 * llamadas, así que la comprobación vive junto a los datos. RLS es la
 * segunda barrera (is_admin() en las políticas).
 */

export interface AdminOverview {
  students: number;
  studentsWithAccess: number;
  publishedLessons: number;
  draftLessons: number;
  lessonsWithoutVideo: number;
  publishedProducts: number;
}

export async function getAdminOverview(): Promise<AdminOverview> {
  await requireAdmin();
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const count = async (
    query: PromiseLike<{
      count: number | null;
      error: { message: string } | null;
    }>,
  ) => {
    const { count, error } = await query;
    if (error)
      throw new Error(`No se pudo cargar el resumen: ${error.message}`);
    return count ?? 0;
  };

  const [students, access, published, drafts, noVideo, products] =
    await Promise.all([
      count(
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "student"),
      ),
      count(
        supabase
          .from("entitlements")
          .select("*", { count: "exact", head: true })
          .is("revoked_at", null)
          .lte("starts_at", nowIso)
          .or(`ends_at.is.null,ends_at.gt.${nowIso}`),
      ),
      count(
        supabase
          .from("lessons")
          .select("*", { count: "exact", head: true })
          .eq("status", "published"),
      ),
      count(
        supabase
          .from("lessons")
          .select("*", { count: "exact", head: true })
          .eq("status", "draft"),
      ),
      count(
        supabase
          .from("lessons")
          .select("*", { count: "exact", head: true })
          .neq("video_status", "ready"),
      ),
      count(
        supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .eq("status", "published"),
      ),
    ]);

  return {
    students,
    studentsWithAccess: access,
    publishedLessons: published,
    draftLessons: drafts,
    lessonsWithoutVideo: noVideo,
    publishedProducts: products,
  };
}
