import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonSidebar } from "@/components/player/lesson-sidebar";
import { hasAccess } from "@/lib/server/access";
import { requireUser } from "@/lib/server/auth";
import { getCourseBySlug } from "@/lib/server/catalog";
import { getCourseLessonProgress } from "@/lib/server/progress";

export async function generateMetadata({
  params,
}: LayoutProps<"/aprender/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  return { title: course ? `${course.title} | Ecco Academia` : undefined };
}

/**
 * Aula del curso: la clase a todo el ancho y el menú de clases desplegable. El
 * menú vive en el layout para no perder el scroll al cambiar de clase.
 */
export default async function PlayerLayout({
  children,
  params,
}: LayoutProps<"/aprender/[slug]">) {
  const { slug } = await params;
  await requireUser(`/aprender/${slug}`);
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const [canWatchAll, progress] = await Promise.all([
    hasAccess(course.productId),
    getCourseLessonProgress(course.courseId),
  ]);

  return (
    <>
      <LessonSidebar
        slug={course.slug}
        courseTitle={course.title}
        modules={course.modules}
        completedIds={progress
          .filter((p) => p.completedAt)
          .map((p) => p.lessonId)}
        canWatchAll={canWatchAll}
      />
      {children}
    </>
  );
}
