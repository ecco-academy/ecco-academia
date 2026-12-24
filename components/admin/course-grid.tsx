import Link from "next/link";
import { ContentStatusText } from "@/components/admin/page-parts";
import { CourseCover } from "@/components/course-cover";
import { formatPrice } from "@/lib/format";
import type { AdminCourseListItem } from "@/lib/server/admin-content";

/** Tarjetas compactas de curso: caben más por fila, pero no crecen sin límite. */
export function CourseGrid({ courses }: { courses: AdminCourseListItem[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-[repeat(auto-fill,minmax(300px,380px))]">
      {courses.map((c) => (
        <li
          key={c.productId}
          className="relative rounded-md border bg-card p-4 text-sm transition-colors hover:border-neutral-400"
        >
          <div className="flex items-center gap-3">
            <CourseCover course={c} className="w-16 shrink-0 rounded" />
            <div className="min-w-0">
              <h2 className="truncate font-medium text-heading">
                {/* El enlace cubre toda la tarjeta. */}
                <Link
                  href={`/admin/contenido/${c.productId}`}
                  className="after:absolute after:inset-0"
                >
                  {c.title}
                </Link>
              </h2>
              <p className="truncate text-gray-base">/{c.slug}</p>
            </div>
          </div>
          <p className="mt-3 text-gray-dark">
            {c.publishedLessons}{" "}
            {c.publishedLessons === 1 ? "clase publicada" : "clases publicadas"}
            {c.draftLessons > 0 && ` · ${c.draftLessons} en borrador`}
          </p>
          <div className="mt-1 flex items-center justify-between gap-2 text-gray-base">
            <span>
              {c.price
                ? formatPrice(c.price.amountCents, c.price.currency)
                : "Sin precio"}
              {c.isFeatured && " · En la portada"}
            </span>
            <ContentStatusText status={c.status} />
          </div>
        </li>
      ))}
    </ul>
  );
}
