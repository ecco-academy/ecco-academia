import React, { ReactNode } from "react";
import Image from "@/components/ui/image";
import type { CourseDetail } from "@/types/course";

export interface BannerSectionProps {
  title: ReactNode;
  description: ReactNode;
  /** Qué ofrece la academia, debajo de la descripción. */
  offer: ReactNode;
  desktopImageSrc: string;
  mobileImageSrc: string;
  imageAlt: string;
  /** Curso del que se toma la instructora; sin él no se muestra. */
  course: CourseDetail | null;
}

/**
 * Portada. En PC ocupa media pantalla (sin contar la cabecera) y la foto es el
 * fondo a todo lo ancho, con el texto sobre la pared vacía de la izquierda.
 * En móvil y tablet vertical: el texto encima y la foto debajo.
 */
export const BannerSection: React.FC<BannerSectionProps> = ({
  title,
  description,
  offer,
  desktopImageSrc,
  mobileImageSrc,
  imageAlt,
  course,
}) => {
  return (
    <section className="relative flex flex-col bg-[#ebeaed] pt-14 lg:min-h-[calc(50svh+3.5rem)]">
      <div className="flex flex-col items-start justify-center lg:relative lg:z-10 lg:w-[49%] lg:flex-1 px-5 py-8 md:px-16 md:py-12 lg:py-4 lg:pr-2 lg:pl-[22vw]">
        {course?.instructor && (
          <div className="mb-5 flex items-center gap-3">
            <Image
              className="size-11 rounded-xl object-cover"
              src={course.instructor.avatarUrl || "/profile.png"}
              alt=""
              width={44}
              height={44}
            />
            <p className="text-gray-base">
              <span className="font-semibold text-heading">Ecco Academia</span> por{" "}
              <span className="font-semibold text-heading">
                {course.instructor.name}
              </span>
            </p>
          </div>
        )}

        <h1 className="mb-4 max-w-[11em] text-[31px] leading-[1.12] font-bold text-balance text-heading md:text-[44px] lg:text-[clamp(27px,calc(3.4vw-8px),62px)]">
          {title}
        </h1>
        <p className="text-base text-gray-base min-[1700px]:text-lg">
          {description}
        </p>

        <p className="mt-2 max-w-[26em] text-pretty text-base text-gray-base min-[1700px]:text-lg [&_strong]:font-bold [&_strong]:text-heading">
          {offer}
        </p>
      </div>

      <div className="relative min-h-[62vw] flex-1 lg:absolute lg:inset-0 lg:min-h-0">
        {/* Las fotos son transparentes: el gris es el color plano de la sección. */}
        {/* <picture>: cada pantalla descarga solo su foto, y sin esperar (es lo primero que se ve). */}
        <picture>
          <source media="(min-width: 1024px)" srcSet={desktopImageSrc} />
          <Image
            className="object-cover object-bottom lg:object-[100%_76%]"
            src={mobileImageSrc}
            alt={imageAlt}
            fill
            unoptimized
            loading="eager"
            decoding="sync"
            fetchPriority="high"
          />
        </picture>
      </div>
    </section>
  );
};
