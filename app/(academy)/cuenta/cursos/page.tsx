import type { Metadata } from "next";
import Link from "next/link";
import { CourseCover } from "@/components/course-cover";
import { Button } from "@/components/ui/button";
import { getMyCourses } from "@/lib/server/access";
import { requireUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Mis cursos | Ecco Academia" };

/** Cursos a los que el alumno tiene acceso, con su avance. */
export default async function MyCoursesPage() {
  await requireUser("/cuenta/cursos");
  const courses = await getMyCourses();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 lg:px-8 lg:pt-10">
      <h1 className="mb-6 text-3xl font-semibold text-heading">Mis cursos</h1>

      {courses.length === 0 ? (
        <div className="rounded-lg border bg-card px-4 py-10 text-center">
          <p className="mb-4 text-gray-base">Todavía no tienes ningún curso.</p>
          <Button asChild>
            <Link href="/home">Ver cursos</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <li
              key={course.productId}
              className="relative overflow-hidden rounded-lg border bg-card focus-within:ring-2 focus-within:ring-ring"
            >
              <CourseCover course={course} />
              <div className="p-4 sm:p-6">
                <h2 className="text-lg font-semibold text-heading">
                  {/* El enlace cubre toda la tarjeta (after:absolute). */}
                  <Link
                    href={`/aprender/${course.slug}`}
                    className="outline-none after:absolute after:inset-0"
                  >
                    {course.title}
                  </Link>
                </h2>
                <div
                  className="mt-4 h-1.5 overflow-hidden rounded-full bg-primary/25"
                  aria-hidden
                >
                  <div
                    className="h-full bg-primary-dark"
                    style={{ width: `${course.percent}%` }}
                  />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {Math.round(course.percent)}% completado ·{" "}
                  {course.completedLessons} de {course.totalLessons} clases
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
