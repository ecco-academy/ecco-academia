import Link from "next/link";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import {
  createLesson,
  deleteLesson,
  deleteModule,
  moveLesson,
  moveModule,
  updateModule,
} from "@/app/admin/contenido/actions";
import { ActionButton } from "@/components/admin/action-button";
import { AdminForm } from "@/components/admin/admin-form";
import { TextareaField, TextField } from "@/components/admin/fields";
import { ContentStatusText } from "@/components/admin/page-parts";
import { formatTimecode } from "@/lib/format";
import type { AdminModule } from "@/lib/server/admin-content";

/** Un módulo del temario con sus clases, en el orden en que las ve el alumno. */
export function ModuleCard({
  productId,
  module,
  number,
  isLast,
}: {
  productId: string;
  module: AdminModule;
  number: number;
  isLast: boolean;
}) {
  return (
    <article className="overflow-hidden rounded-md border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
        <h3 className="text-sm font-semibold text-heading">
          {number}. {module.title}
        </h3>
        <div className="flex flex-wrap items-center">
          <ActionButton
            action={moveModule.bind(null, module.id, "up")}
            disabled={number === 1}
            aria-label={`Subir módulo ${module.title}`}
          >
            <ArrowUp aria-hidden />
          </ActionButton>
          <ActionButton
            action={moveModule.bind(null, module.id, "down")}
            disabled={isLast}
            aria-label={`Bajar módulo ${module.title}`}
          >
            <ArrowDown aria-hidden />
          </ActionButton>
          <ActionButton
            action={deleteModule.bind(null, module.id)}
            confirm={`¿Borrar el módulo «${module.title}»?`}
            aria-label={`Borrar módulo ${module.title}`}
          >
            <Trash2 aria-hidden />
          </ActionButton>
        </div>
      </div>

      {module.lessons.length === 0 ? (
        <p className="px-4 py-4 text-sm text-gray-base">
          Este módulo no tiene clases.
        </p>
      ) : (
        <ol className="divide-y">
          {module.lessons.map((lesson, i) => (
            <li
              key={lesson.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-1"
            >
              <Link
                href={`/admin/contenido/${productId}/clases/${lesson.id}`}
                className="min-w-48 flex-1 py-1 text-sm font-medium text-gray-dark hover:underline"
              >
                {lesson.title}
              </Link>
              {lesson.duration_s !== null && (
                <span className="text-sm text-gray-base tabular-nums">
                  {formatTimecode(lesson.duration_s)}
                </span>
              )}
              {lesson.is_preview && (
                <span className="text-sm text-gray-base">Gratis</span>
              )}
              {lesson.status !== "published" && (
                <ContentStatusText status={lesson.status} />
              )}
              <div className="flex flex-wrap items-center">
                <ActionButton
                  action={moveLesson.bind(null, lesson.id, "up")}
                  disabled={i === 0}
                  aria-label={`Subir clase ${lesson.title}`}
                >
                  <ArrowUp aria-hidden />
                </ActionButton>
                <ActionButton
                  action={moveLesson.bind(null, lesson.id, "down")}
                  disabled={i === module.lessons.length - 1}
                  aria-label={`Bajar clase ${lesson.title}`}
                >
                  <ArrowDown aria-hidden />
                </ActionButton>
                <ActionButton
                  action={deleteLesson.bind(null, lesson.id, undefined)}
                  confirm={`¿Borrar la clase «${lesson.title}»? Se borran también su texto y el avance de los alumnos en ella. No se puede deshacer.`}
                  aria-label={`Borrar clase ${lesson.title}`}
                >
                  <Trash2 aria-hidden />
                </ActionButton>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="flex flex-col gap-1 border-t px-4 py-3 text-sm">
        <details>
          <summary className="w-fit cursor-pointer py-1 font-medium text-gray-dark">
            Añadir clase
          </summary>
          <AdminForm
            action={createLesson.bind(null, productId, module.id)}
            submitLabel="Crear y editar"
            className="py-4"
          >
            <TextField
              label="Título de la clase"
              name="title"
              required
              maxLength={200}
            />
          </AdminForm>
        </details>
        <details>
          <summary className="w-fit cursor-pointer py-1 font-medium text-gray-dark">
            Editar módulo
          </summary>
          <AdminForm
            action={updateModule.bind(null, module.id)}
            submitLabel="Guardar módulo"
            className="py-4"
          >
            <TextField
              label="Título"
              name="title"
              required
              maxLength={200}
              defaultValue={module.title}
            />
            <TextareaField
              label="Descripción"
              name="description"
              rows={4}
              defaultValue={module.description ?? ""}
            />
          </AdminForm>
        </details>
      </div>
    </article>
  );
}
