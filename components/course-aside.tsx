import type { ReactNode } from "react";
import { StartCourseButton } from "@/components/start-course-button";
import { CourseRating } from "@/components/course-rating";
import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Clock,
  Star,
  type LucideIcon,
} from "lucide-react";
import { formatDuration, formatPrice } from "@/lib/format";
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
  ratingAverage,
  className,
}: {
  course: CourseDetail;
  /** Nota media de 0 a 5; null si aún no hay valoraciones (no se muestra). */
  ratingAverage: number | null;
  className?: string;
}) {
  const facts: { icon: LucideIcon; label: string; value: ReactNode }[] = [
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
  if (ratingAverage !== null) {
    facts.push({
      icon: Star,
      label: "Valoración",
      value: <CourseRating average={ratingAverage} />,
    });
  }

  return (
    <aside className={className}>
      <div className="divide-y rounded-lg border bg-card px-4 sm:px-6">
        <section aria-labelledby="el-curso-incluye" className="py-6">
          <h2
            id="el-curso-incluye"
            className="mb-4 text-lg font-semibold text-heading"
          >
            El curso incluye
          </h2>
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
          {/* En móvil el botón va en la barra fija de abajo (StartCourseBar). */}
          <div className="mt-6 hidden lg:block">
            <StartCourseButton slug={course.slug} />
          </div>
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

        {course.price && (
          <section aria-labelledby="precio" className="py-6">
            <h2 id="precio" className="mb-3 text-lg font-semibold text-heading">
              Precio
            </h2>
            <p className="text-3xl font-semibold whitespace-nowrap text-gray-dark">
              {formatPrice(course.price.amountCents, course.price.currency)}
            </p>
            <p className="mt-1 text-sm text-gray-base">
              Curso completo con acceso a todos los módulos y lecciones de por
              vida desde la compra.
            </p>
          </section>
        )}
      </div>
    </aside>
  );
}
