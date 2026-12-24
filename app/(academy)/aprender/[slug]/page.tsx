import { notFound, redirect } from "next/navigation";
import { hasAccess } from "@/lib/server/access";
import { requireUser } from "@/lib/server/auth";
import { getCourseBySlug } from "@/lib/server/catalog";
import { getCourseLessonProgress } from "@/lib/server/progress";

/** Entrada al aula: lleva a la primera clase sin completar. */
export default async function PlayerIndexPage({
  params,
}: PageProps<"/aprender/[slug]">) {
  const { slug } = await params;
  await requireUser(`/aprender/${slug}`);
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const [canWatchAll, progress] = await Promise.all([
    hasAccess(course.productId),
    getCourseLessonProgress(course.courseId),
  ]);
  const completed = new Set(
    progress.filter((p) => p.completedAt).map((p) => p.lessonId),
  );
  const available = course.modules
    .flatMap((m) => m.lessons)
    .filter((l) => canWatchAll || l.isPreview);
  const next = available.find((l) => !completed.has(l.id)) ?? available[0];

  redirect(
    next
      ? `/aprender/${slug}/${next.id}`
      : canWatchAll
        ? `/courses/${slug}/details`
        : `/courses/${slug}/payment`,
  );
}
