import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils/utils";
import type { CourseSummary } from "@/types/course";

/** Portadas con texto guardadas en /public, por slug del curso. */
const LOCAL_COVERS: Record<string, string> = {
  "mapa-negocio-de-masajes": "/portada-mapa-negocio-de-masajes.webp",
};

/**
 * Imagen del curso (2:1). Provisional: sin portada propia se usa el banner de la
 * home, que trae una franja de color arriba (el scale desde abajo la recorta).
 */
export function CourseCover({
  course,
  className,
}: {
  course: Pick<CourseSummary, "coverUrl" | "slug" | "title">;
  className?: string;
}) {
  const cover = course.coverUrl ?? LOCAL_COVERS[course.slug];

  return (
    <div className={cn("relative aspect-[2/1] overflow-hidden", className)}>
      <Image
        src={cover ?? "/bannerDesktop.png"}
        alt={course.title}
        width={900}
        height={450}
        className={cn(
          "absolute inset-0 w-full h-full object-cover",
          !cover && "origin-bottom scale-105 object-[80%_50%]",
        )}
      />
    </div>
  );
}
