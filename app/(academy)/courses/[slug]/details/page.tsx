import Link from "next/link";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hasAccess } from "@/lib/server/access";
import { getSessionUser } from "@/lib/server/auth";
import { getCourseBySlug } from "@/lib/server/catalog";
import { getCourseLessonProgress } from "@/lib/server/progress";
import { CourseBreadcrumb } from "@/components/course-breadcrumb";
import { StartCourseBar } from "@/components/start-course-button";
import { CourseAside } from "@/components/course-aside";
import { CourseCover } from "@/components/course-cover";
import { CourseContent } from "@/components/course-content";
import { CourseOutcomes } from "@/components/course-outcomes";

// PENDIENTE: aún no hay valoraciones reales. Esta nota es de muestra para ver
// el diseño en local; en producción no se muestra nada.
const ratingAverage = process.env.NODE_ENV === "development" ? 4.8 : null;

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  // Sin acceso solo se abren las clases gratis; las demás llevan a la compra.
  const canWatch = await hasAccess(course.productId);
  // La página es pública: el progreso exige sesión, así que solo se pide con ella.
  const progress = (await getSessionUser())
    ? await getCourseLessonProgress(course.courseId)
    : [];
  const paymentHref = `/courses/${course.slug}/payment`;
  const playerHref = `/aprender/${course.slug}`;

  return (
    <div>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-8 px-4 pt-6 pb-28 lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr] lg:px-8 lg:pt-10 lg:pb-16">
        <div className="col-start-1 row-start-1 pb-4 lg:col-end-3 lg:pb-6">
          <CourseBreadcrumb courseTitle={course.title} />
        </div>

        <header className="col-start-1 row-start-2 lg:col-end-3">
          <CourseCover course={course} className="mb-6 rounded-lg" />
          <h1 className="mb-3 text-2xl font-semibold text-heading lg:text-3xl">
            {course.title}
          </h1>
          <p className="text-gray-dark">{course.description}</p>
        </header>

        <div className="col-start-1 row-start-3 lg:col-end-3">
          <CourseOutcomes outcomes={course.learningOutcomes} />

          <CourseContent
            course={course}
            completedIds={progress
              .filter((p) => p.completedAt)
              .map((p) => p.lessonId)}
            canWatchAll={canWatch}
            lessonHref={(lesson) =>
              canWatch || lesson.isPreview
                ? `${playerHref}/${lesson.id}`
                : paymentHref
            }
          />

          <Button asChild size="lg" className="mt-8">
            <Link href={playerHref}>
              <Play className="fill-current" aria-hidden />
              Iniciar curso
            </Link>
          </Button>
        </div>

        <CourseAside
          course={course}
          ratingAverage={ratingAverage}
          className="col-start-1 row-start-4 mt-8 lg:sticky lg:top-24 lg:col-start-3 lg:row-start-2 lg:row-end-4 lg:mt-0 lg:self-start"
        />
      </div>

      <StartCourseBar slug={course.slug} />
    </div>
  );
}
