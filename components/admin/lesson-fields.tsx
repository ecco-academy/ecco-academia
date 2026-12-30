import {
  CheckboxField,
  SelectField,
  TextareaField,
  TextField,
} from "@/components/admin/fields";
import { MarkdownField } from "@/components/admin/markdown-field";
import { Panel } from "@/components/admin/page-parts";
import { formatTimecode } from "@/lib/format";
import type { getAdminLesson } from "@/lib/server/admin-content";

type Lesson = NonNullable<Awaited<ReturnType<typeof getAdminLesson>>>["lesson"];

/** Campos de una clase, para crearla (sin `lesson`) o editarla. */
export function LessonFields({
  modules,
  moduleId,
  lesson,
  notes = "",
  video,
}: {
  modules: { id: string; title: string }[];
  moduleId?: string;
  lesson?: Lesson;
  notes?: string;
  video: React.ReactNode;
}) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Panel>
        <div className="space-y-5">
          <TextField
            label="Título"
            name="title"
            required
            maxLength={200}
            defaultValue={lesson?.title}
          />
          {/* El contador del título ya separa: sin -mt-3 queda mucho hueco. */}
          <div className="-mt-3 space-y-2">
            <h2 className="text-sm font-medium text-heading">Vídeo</h2>
            {video}
          </div>
          <MarkdownField
            label="Contenido de la clase"
            name="content"
            maxLength={100_000}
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
              defaultValue={moduleId}
              options={modules.map((m, i) => ({
                value: m.id,
                label: `${i + 1}. ${m.title}`,
              }))}
            />
            <SelectField
              label="Estado"
              name="status"
              defaultValue={lesson?.status ?? "draft"}
              options={[
                { value: "draft", label: "Borrador" },
                { value: "published", label: "Publicada" },
                { value: "archived", label: "Archivada" },
              ]}
            />
            {/* Con vídeo, la duración la pone Mux. */}
            {!lesson?.mux_playback_id && (
              <TextField
                label="Duración"
                name="duration_s"
                maxLength={8}
                placeholder="6:57"
                defaultValue={
                  typeof lesson?.duration_s === "number"
                    ? formatTimecode(lesson.duration_s)
                    : ""
                }
                hint="minutos:segundos"
              />
            )}
          </div>
          <CheckboxField
            label="Clase gratis"
            name="is_preview"
            defaultChecked={lesson?.is_preview}
            hint="Se puede ver sin comprar el curso."
          />
          <TextareaField
            label="Descripción corta"
            name="description"
            rows={2}
            maxLength={5000}
            defaultValue={lesson?.description ?? ""}
            hint="Se muestra solo si la clase no tiene contenido escrito."
          />
        </div>
      </Panel>
    </div>
  );
}
