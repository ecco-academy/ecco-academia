import { InstructorForm } from "@/components/admin/instructor-form";
import { PageHeader, Panel } from "@/components/admin/page-parts";
import { requireAdmin } from "@/lib/server/auth";

export const metadata = { title: "Nuevo instructor" };

export default async function NewInstructorPage() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Nuevo instructor"
        back={{ href: "/admin/instructores", label: "Instructores" }}
      />
      <Panel className="max-w-2xl">
        <InstructorForm />
      </Panel>
    </div>
  );
}
