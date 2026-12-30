import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  deleteLesson,
  deleteModule,
  updateModule,
} from "@/app/admin/contenido/actions";
import { ActionButton } from "@/components/admin/action-button";
import { TextareaField, TextField } from "@/components/admin/fields";
import { FormDialog } from "@/components/admin/form-dialog";
import { ContentStatusText } from "@/components/admin/page-parts";
import { Button } from "@/components/ui/button";
import { formatTimecode } from "@/lib/format";
import type { AdminModule } from "@/lib/server/admin-content";

/** Un módulo del temario con sus clases, en el orden en que las ve el alumno. */
export function ModuleCard({
  productId,
  module,
  number,
}: {
  productId: string;
  module: AdminModule;
  number: number;
}) {
  return (
    <article className="overflow-hidden rounded-md border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
        <h3 className="text-sm font-semibold text-heading">
          {number}. {module.title}
        </h3>
        <div className="flex flex-wrap items-center gap-1">
          <FormDialog
            icon={<Pencil aria-hidden />}
            label="Editar"
            context={`módulo ${module.title}`}
            title="Editar módulo"
            action={updateModule.bind(null, module.id)}
            submitLabel="Guardar módulo"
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
              rows={6}
              maxLength={5000}
              defaultValue={module.description ?? ""}
            />
          </FormDialog>
          <ActionButton
            action={deleteModule.bind(null, module.id)}
            confirm={{
              title: `¿Borrar el módulo «${module.title}»?`,
              description:
                "Solo se puede borrar si no tiene clases. No se puede deshacer.",
              label: "Borrar módulo",
            }}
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
          {module.lessons.map((lesson) => (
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
              {lesson.is_preview && (
                <span className="text-sm text-gray-base">Gratis</span>
              )}
              {lesson.duration_s !== null && (
                <span className="text-sm text-gray-base tabular-nums">
                  {formatTimecode(lesson.duration_s)}
                </span>
              )}
              {lesson.status !== "published" && (
                <ContentStatusText status={lesson.status} />
              )}
              <div className="flex flex-wrap items-center">
                <ActionButton
                  action={deleteLesson.bind(null, lesson.id, undefined)}
                  confirm={{
                    title: `¿Borrar la clase «${lesson.title}»?`,
                    description:
                      "Se borran también su texto y el avance de los alumnos en ella. No se puede deshacer.",
                    label: "Borrar clase",
                  }}
                  aria-label={`Borrar clase ${lesson.title}`}
                >
                  <Trash2 aria-hidden />
                </ActionButton>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="border-t px-4 py-3">
        <Button asChild variant="outline" size="sm">
          <Link
            href={`/admin/contenido/${productId}/clases/nueva?modulo=${module.id}`}
          >
            <Plus aria-hidden />
            Añadir clase
            <span className="sr-only"> al módulo {module.title}</span>
          </Link>
        </Button>
      </div>
    </article>
  );
}
