import Link from "next/link";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { getCourseBySlug } from "@/lib/server/catalog";
import { CourseBreadcrumb } from "@/components/course-breadcrumb";
import { BuyCourseBar, BuyCourseButton } from "@/components/buy-course-button";
import { CourseAside } from "@/components/course-aside";
import { CourseCover } from "@/components/course-cover";
import { CourseContent } from "@/components/course-content";
import { CourseRating } from "@/components/course-rating";
import { CourseOutcomes } from "@/components/course-outcomes";

// PENDIENTE: aún no hay valoraciones reales. Esta nota es de muestra para ver
// el diseño en local; en producción no se muestra nada.
const ratingAverage = process.env.NODE_ENV === "development" ? 4.8 : null;

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  return (
    // clip: la franja de fondo mide 100vw y no debe crear scroll horizontal.
    <div className="isolate overflow-x-clip">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-8 px-4 pt-6 pb-28 lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr] lg:px-8 lg:pt-10 lg:pb-16">
        {/* Franja de fondo: ocupa las filas de la miga de pan y la cabecera. */}
        <div className="relative -z-10 col-span-full row-start-1 row-end-3">
          <div className="absolute -top-6 bottom-0 left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-primary/5 lg:-top-10">
            {/* Hojas centradas en el margen derecho, solo si caben junto a la tarjeta. */}
            <Image
              src="/hojas-largas.svg"
              alt=""
              width={170}
              height={430}
              className="absolute top-0 right-[calc((100%-1516px)/4)] hidden w-[150px] opacity-50 2xl:block"
            />
          </div>
        </div>

        <div className="col-span-full row-start-1">
          <CourseBreadcrumb courseTitle={course.title} />
        </div>

        <header className="relative col-start-1 row-start-2 pt-4 pb-8 md:pt-6 lg:col-end-3 lg:pt-10 lg:pb-16">
          {/* En móvil la imagen abre la página; en PC va en la tarjeta de compra. */}
          <CourseCover course={course} className="mb-4 rounded-lg lg:hidden" />

          <h1 className="font-semibold text-heading text-3xl lg:text-4xl mb-3">
            {course.title}
          </h1>
          {ratingAverage !== null && <CourseRating average={ratingAverage} />}
          <p className="text-gray-dark xl:max-w-xl">{course.description}</p>

          {/* En móvil el botón va en la barra fija de abajo (BuyCourseBar). */}
          <div className="mt-8 hidden w-72 lg:block">
            <BuyCourseButton course={course} />
          </div>

          {/* Decoración en el hueco entre el texto y la tarjeta (solo si cabe). */}
          <Image
            src="/piedras-masaje.svg"
            alt=""
            width={220}
            height={340}
            className="absolute right-0 bottom-0 hidden w-52 opacity-50 xl:block"
          />
        </header>

        <div className="col-start-1 row-start-3 lg:col-end-3">
          <CourseOutcomes outcomes={course.learningOutcomes} />

          <CourseContent
            course={course}
            // Sin reproductor todavía: cada clase lleva a la compra.
            lessonHref={() => `/courses/${course.slug}/payment`}
          />

          {/* Sin reproductor todavía: lleva a la compra (pide sesión si no la hay). */}
          <Button asChild size="lg" className="mt-8">
            <Link href={`/courses/${course.slug}/payment`}>
              <Play className="fill-current" aria-hidden />
              Iniciar curso
            </Link>
          </Button>
        </div>

        <CourseAside
          course={course}
          className="col-start-1 row-start-4 mt-8 lg:sticky lg:top-24 lg:col-start-3 lg:row-start-2 lg:row-end-4 lg:mt-10 lg:self-start"
        />
      </div>

      <BuyCourseBar course={course} />
    </div>
  );
}
