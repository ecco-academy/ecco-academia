import { AdminForm } from "@/components/admin/admin-form";
import { TextField } from "@/components/admin/fields";
import { PageHeader, Panel } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/server/auth";
import { createCourse } from "../actions";

export const metadata = { title: "Nuevo curso" };

export default async function NewCoursePage() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Nuevo curso"
        description="Se crea en borrador: nadie lo ve hasta que lo publiques."
        back={{ href: "/admin/contenido", label: "Contenido" }}
      />
      <Panel className="max-w-2xl">
        <AdminForm action={createCourse} submitLabel="Crear curso">
          <TextField label="Título" name="title" required maxLength={200} />
          <TextField
            label="Dirección web (opcional)"
            name="slug"
            maxLength={100}
            placeholder="mi-curso"
            hint="El final de la dirección del curso: /courses/mi-curso. Si la dejas vacía, sale del título. Después no se puede cambiar."
          />
        </AdminForm>
      </Panel>
    </div>
  );
}
