import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/admin/action-button";
import { InstructorForm } from "@/components/admin/instructor-form";
import { PageHeader, Panel } from "@/components/admin/page-parts";
import { getInstructor } from "@/lib/server/admin-content";
import { deleteInstructor } from "../actions";

export const metadata = { title: "Editar instructor" };

export default async function EditInstructorPage({
  params,
}: PageProps<"/admin/instructores/[instructorId]">) {
  const { instructorId } = await params;
  const instructor = await getInstructor(instructorId);
  if (!instructor) notFound();
  return (
    <div className="space-y-5">
      <PageHeader
        title={instructor.name}
        back={{ href: "/admin/instructores", label: "Instructores" }}
      />
      <Panel className="max-w-2xl">
        <InstructorForm instructor={instructor} />
      </Panel>
      <div className="flex flex-wrap items-center gap-3">
        <ActionButton
          action={deleteInstructor.bind(null, instructor.id)}
          confirm={{
            title: `¿Borrar a ${instructor.name}?`,
            description:
              "Solo se puede borrar si no tiene cursos asignados. No se puede deshacer.",
            label: "Borrar instructor",
          }}
          className="text-destructive"
        >
          <Trash2 aria-hidden />
          Borrar instructor
        </ActionButton>
      </div>
    </div>
  );
}
