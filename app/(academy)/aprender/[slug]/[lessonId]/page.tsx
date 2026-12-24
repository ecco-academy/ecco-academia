import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { LessonHeader } from "@/components/player/lesson-header";
import { LessonNotes } from "@/components/player/lesson-notes";
import { LessonVideo } from "@/components/player/lesson-video";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/server/auth";
import { getCourseBySlug } from "@/lib/server/catalog";
import { getLessonContent } from "@/lib/server/lesson";
import { getLessonNotes } from "@/lib/server/lesson-notes";
import { getCourseLessonProgress } from "@/lib/server/progress";

export default async function LessonPage({
  params,
}: PageProps<"/aprender/[slug]/[lessonId]">) {
  const { slug, lessonId } = await params;
  await requireUser(`/aprender/${slug}/${lessonId}`);
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const lessons = course.modules.flatMap((module, i) =>
    module.lessons.map((lesson) => ({
      ...lesson,
      module,
      moduleNumber: i + 1,
    })),
  );
  const index = lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) notFound();
  const lesson = lessons[index];

  const [content, progress] = await Promise.all([
    getLessonContent(lesson.id),
    getCourseLessonProgress(course.courseId),
  ]);
  // La clase existe pero RLS no deja verla: falta comprar el curso.
  if (!content) redirect(`/courses/${slug}/payment`);

  // Después de comprobar el acceso: el contenido escrito también es de pago.
  const notes = content.notes ?? (await getLessonNotes(slug, lesson.title));

  const state = progress.find((p) => p.lessonId === lesson.id);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const nextHref = next ? `/aprender/${slug}/${next.id}` : null;

  return (
    <div>
      {/* En PC, tres cuartos del ancho y centrado, o menos si la ventana es baja,
          para que el título de la clase quede a la vista bajo el vídeo. */}
      <div className="mx-auto w-full lg:w-[min(75%,calc((100dvh-12rem)*16/9))] lg:pt-6">
        {/* Tarjeta del reproductor; en móvil el vídeo va a todo el ancho. */}
        <div className="lg:rounded-xl lg:border lg:bg-card lg:p-3 lg:shadow-sm">
          <LessonVideo
            key={lesson.id}
            lessonId={lesson.id}
            title={lesson.title}
            src={content.videoUrl}
            startAtS={state?.positionS ?? 0}
            completed={Boolean(state?.completedAt)}
            nextHref={nextHref}
          />
        </div>
        <LessonHeader
          courseTitle={course.title}
          title={lesson.title}
          number={index + 1}
          total={lessons.length}
          moduleNumber={lesson.moduleNumber}
          moduleTitle={lesson.module.title}
          durationS={lesson.durationS}
          next={nextHref ? { href: nextHref, title: next.title } : null}
        />
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-8 pb-10 lg:px-8 lg:pt-10 lg:pb-16">
        <div>
          {notes ? (
            <LessonNotes markdown={notes} />
          ) : (
            content.description && (
              <p className="text-gray-dark">{content.description}</p>
            )
          )}
        </div>

        {previous && (
          <div className="mt-8 border-t pt-6">
            <Button asChild variant="outline">
              <Link href={`/aprender/${slug}/${previous.id}`}>
                <ChevronLeft aria-hidden />
                Clase anterior
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
