import { saveInstructor } from "@/app/admin/instructores/actions";
import { AdminForm } from "@/components/admin/admin-form";
import { TextareaField, TextField } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/image-field";
import type { InstructorRow } from "@/lib/server/admin-content";

export function InstructorForm({ instructor }: { instructor?: InstructorRow }) {
  return (
    <AdminForm
      action={saveInstructor.bind(null, instructor?.id ?? null)}
      submitLabel={instructor ? "Guardar" : "Crear instructor"}
    >
      <TextField
        label="Nombre"
        name="name"
        required
        maxLength={120}
        defaultValue={instructor?.name}
      />
      <TextField
        label="Profesión"
        name="bio"
        maxLength={200}
        defaultValue={instructor?.bio ?? ""}
        hint="Una línea, debajo del nombre."
      />
      <TextareaField
        label="Presentación"
        name="description"
        rows={6}
        maxLength={5000}
        defaultValue={instructor?.description ?? ""}
      />
      <ImageField
        label="Foto"
        name="avatar_url"
        folder="instructores"
        defaultValue={instructor?.avatar_url ?? null}
        previewClassName="size-20 rounded-xl"
        hint="Cuadrada."
      />
    </AdminForm>
  );
}
