import { CourseCover } from "@/components/course-cover";
import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Clock,
  type LucideIcon,
} from "lucide-react";
import { formatDuration } from "@/lib/format";
import type { CourseDetail, CourseLevel } from "@/types/course";
import Image from "@/components/ui/image";

const levelText: Record<CourseLevel, string> = {
  beginner: "Principiante",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

/** Columna lateral de la página pública del curso: qué incluye, compra e instructora. */
export function CourseAside({
  course,
  className,
}: {
  course: CourseDetail;
  className?: string;
}) {
  const facts: { icon: LucideIcon; label: string; value: string }[] = [
    {
      icon: Clock,
      label: "Duración",
      value: course.totalDurationS
        ? formatDuration(course.totalDurationS)
        : "Por definir",
    },
    {
      icon: BookOpen,
      label: "Lecciones",
      value: `${course.lessonsCount} ${course.lessonsCount === 1 ? "clase" : "clases"}`,
    },
    {
      icon: ChartNoAxesColumnIncreasing,
      label: "Nivel",
      value: course.level ? levelText[course.level] : "Todos",
    },
  ];

  return (
    <aside className={className}>
      <div className="overflow-hidden rounded-lg border bg-card">
        <CourseCover course={course} className="hidden lg:block" />
        <div className="divide-y px-4 sm:px-6">
          <section aria-label="Datos del curso" className="py-6">
            <dl className="space-y-3">
              {facts.map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4"
                >
                  <dt className="flex items-center gap-3 text-gray-base">
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </dt>
                  <dd className="font-semibold text-gray-dark">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {course.instructor && (
            <section aria-labelledby="instructora" className="py-6">
              <h2
                id="instructora"
                className="text-lg font-semibold text-heading mb-4"
              >
                Instructora
              </h2>
              <div className="flex items-center gap-4">
                <Image
                  className="size-14 rounded-xl object-cover"
                  width={56}
                  height={56}
                  src={course.instructor.avatarUrl || "/profile.png"}
                  alt={course.instructor.name}
                />
                <div>
                  <p className="font-semibold text-gray-dark">
                    {course.instructor.name}
                  </p>
                  {course.instructor.bio && (
                    <p className="text-sm text-gray-base">
                      {course.instructor.bio}
                    </p>
                  )}
                </div>
              </div>
              {course.instructor.description && (
                <p className="text-sm text-gray-base mt-4">
                  {course.instructor.description}
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </aside>
  );
}
