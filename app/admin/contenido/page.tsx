import Link from "next/link";
import { Plus } from "lucide-react";
import { CourseGrid } from "@/components/admin/course-grid";
import { Empty, PageHeader } from "@/components/admin/page-parts";
import { Button } from "@/components/ui/button";
import { listAdminCourses } from "@/lib/server/admin-content";

export const metadata = { title: "Contenido" };

export default async function ContentPage() {
  const courses = await listAdminCourses();

  return (
    <div className="space-y-5">
      <PageHeader title="Contenido">
        <Button asChild size="sm">
          <Link href="/admin/contenido/nuevo">
            <Plus aria-hidden />
            Nuevo curso
          </Link>
        </Button>
      </PageHeader>
      {courses.length === 0 ? (
        <Empty>Todavía no hay cursos. Crea el primero.</Empty>
      ) : (
        <CourseGrid courses={courses} />
      )}
    </div>
  );
}
