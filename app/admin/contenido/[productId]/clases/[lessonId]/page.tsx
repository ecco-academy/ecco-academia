import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { ActionButton } from "@/components/admin/action-button";
import { AdminForm } from "@/components/admin/admin-form";
import {
  CheckboxField,
  SelectField,
  TextareaField,
  TextField,
} from "@/components/admin/fields";
import { MarkdownField } from "@/components/admin/markdown-field";
import {
  Status,
  ContentStatusText,
  PageHeader,
  Panel,
} from "@/components/admin/page-parts";
import { Button } from "@/components/ui/button";
import { formatTimecode } from "@/lib/format";
import { getAdminCourse, getAdminLesson } from "@/lib/server/admin-content";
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
  const [videoTone, videoLabel] = VIDEO[lesson.video_status];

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
      >
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Panel>
            <div className="space-y-5">
              <TextField
                label="Título"
                name="title"
                required
                maxLength={200}
                defaultValue={lesson.title}
              />
              <MarkdownField
                label="Contenido de la clase"
                name="content"
                defaultValue={notes}
              />
            </div>
          </Panel>
          <Panel title="Ajustes">
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-3 xl:grid-cols-1">
                <SelectField
                  label="Módulo"
                  name="module_id"
                  defaultValue={lesson.module_id}
                  options={course.modules.map((m, i) => ({
                    value: m.id,
                    label: `${i + 1}. ${m.title}`,
                  }))}
                />
                <SelectField
                  label="Estado"
                  name="status"
                  defaultValue={lesson.status}
                  options={[
                    { value: "draft", label: "Borrador" },
                    { value: "published", label: "Publicada" },
                    { value: "archived", label: "Archivada" },
                  ]}
                />
                <TextField
                  label="Duración"
                  name="duration_s"
                  placeholder="6:57"
                  defaultValue={
                    lesson.duration_s === null
                      ? ""
                      : formatTimecode(lesson.duration_s)
                  }
                  hint="minutos:segundos"
                />
              </div>
              <CheckboxField
                label="Clase gratis"
                name="is_preview"
                defaultChecked={lesson.is_preview}
                hint="Se puede ver sin comprar el curso."
              />
              <TextareaField
                label="Descripción corta"
                name="description"
                rows={2}
                defaultValue={lesson.description ?? ""}
                hint="Se muestra solo si la clase no tiene contenido escrito."
              />
            </div>
          </Panel>
        </div>
      </AdminForm>

      <div className="flex flex-wrap items-center gap-3">
        <ActionButton
          action={deleteLesson.bind(null, lesson.id, courseHref)}
          confirm={`¿Borrar la clase «${lesson.title}»? Se borran también su texto y el avance de los alumnos en ella. No se puede deshacer.`}
          className="text-destructive"
        >
          <Trash2 aria-hidden />
          Borrar clase
        </ActionButton>
      </div>
    </div>
  );
}
