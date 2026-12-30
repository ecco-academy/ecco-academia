import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin/admin-form";
import { LessonFields } from "@/components/admin/lesson-fields";
import { PageHeader } from "@/components/admin/page-parts";
import { getAdminCourse } from "@/lib/server/admin-content";
import { createLesson } from "../../../actions";

export const metadata = { title: "Nueva clase" };

/** Formulario vacío: la clase no existe hasta que se guarda. */
export default async function NewLessonPage({
  params,
  searchParams,
}: PageProps<"/admin/contenido/[productId]/clases/nueva">) {
  const [{ productId }, { modulo }] = await Promise.all([params, searchParams]);
  const course = await getAdminCourse(productId);
  if (!course || course.modules.length === 0) notFound();

  return (
    <div className="space-y-5">
      <PageHeader
        title="Nueva clase"
        back={{
          href: `/admin/contenido/${course.productId}`,
          label: course.title,
        }}
      />
      <AdminForm
        action={createLesson.bind(null, course.productId)}
        submitLabel="Crear clase"
      >
        <LessonFields
          modules={course.modules}
          moduleId={typeof modulo === "string" ? modulo : undefined}
          video={
            <p className="rounded-md border border-dashed p-4 text-sm text-gray-base">
              Podrás subirlo desde la clase cuando la hayas creado.
            </p>
          }
        />
      </AdminForm>
    </div>
  );
}
