import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { ActionButton } from "@/components/admin/action-button";
import { AdminForm } from "@/components/admin/admin-form";
import { LessonFields } from "@/components/admin/lesson-fields";
import {
  Status,
  ContentStatusText,
  PageHeader,
} from "@/components/admin/page-parts";
import { VideoPanel } from "@/components/admin/video-panel";
import { Button } from "@/components/ui/button";
import { getAdminCourse, getAdminLesson } from "@/lib/server/admin-content";
import { isMuxConfigured } from "@/lib/server/mux";
import { deleteLesson, updateLesson } from "../../../actions";

export const metadata = { title: "Editar clase" };

const VIDEO = {
  waiting: ["muted", "Sin vídeo"],
  ready: ["neutral", "Vídeo listo"],
  errored: ["red", "Error en el vídeo"],
} as const;

export default async function EditLessonPage({
  params,
}: PageProps<"/admin/contenido/[productId]/clases/[lessonId]">) {
  const { productId, lessonId } = await params;
  const course = await getAdminCourse(productId);
  if (!course) notFound();
  const found = await getAdminLesson(course.slug, course.courseId, lessonId);
  if (!found) notFound();
  const { lesson, notes } = found;

  const courseHref = `/admin/contenido/${course.productId}`;
  const isProcessing = lesson.mux_upload_id !== null;
  const hasVideo = lesson.mux_playback_id !== null;
  const [videoTone, videoLabel] = isProcessing
    ? (["muted", "Procesando vídeo"] as const)
    : VIDEO[lesson.video_status];

  return (
    <div className="space-y-5">
      <PageHeader
        title={lesson.title}
        description={
          <span className="flex flex-wrap gap-3">
            <ContentStatusText status={lesson.status} />
            <Status tone={videoTone}>{videoLabel}</Status>
          </span>
        }
        back={{ href: courseHref, label: course.title }}
      >
        {lesson.status === "published" && course.status === "published" && (
          <Button asChild variant="outline" size="sm">
            <Link
              href={`/aprender/${course.slug}/${lesson.id}`}
              target="_blank"
            >
              Ver como alumno
              <ExternalLink aria-hidden />
            </Link>
          </Button>
        )}
      </PageHeader>

      <AdminForm
        action={updateLesson.bind(null, lesson.id)}
        submitLabel="Guardar clase"
        actions={
          <ActionButton
            action={deleteLesson.bind(null, lesson.id, courseHref)}
            confirm={{
              title: `¿Borrar la clase «${lesson.title}»?`,
              description:
                "Se borran también su texto y el avance de los alumnos en ella. No se puede deshacer.",
              label: "Borrar clase",
            }}
            className="text-destructive"
          >
            <Trash2 aria-hidden />
            Borrar clase
          </ActionButton>
        }
      >
        <LessonFields
          modules={course.modules}
          moduleId={lesson.module_id}
          lesson={lesson}
          notes={notes}
          video={
            <VideoPanel
              lessonId={lesson.id}
              enabled={isMuxConfigured()}
              hasVideo={hasVideo}
              isProcessing={isProcessing}
              hasFailed={lesson.video_status === "errored"}
              durationS={lesson.duration_s}
            />
          }
        />
      </AdminForm>
    </div>
  );
}
