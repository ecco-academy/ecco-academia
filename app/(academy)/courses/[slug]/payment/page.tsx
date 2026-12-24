import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, CreditCard } from "lucide-react";
import { getCourseBySlug } from "@/lib/server/catalog";
import { CourseBreadcrumb } from "@/components/course-breadcrumb";
import { CourseCover } from "@/components/course-cover";
import { Button } from "@/components/ui/button";
import { formatDuration, formatPrice } from "@/lib/format";

export default async function CoursePaymentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // La sesión la exige proxy.ts; aquí solo se pinta la página.
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const courseHref = `/courses/${course.slug}/details`;
  const price =
    course.price &&
    formatPrice(course.price.amountCents, course.price.currency);
  const included = [
    "Acceso de por vida",
    course.lessonsCount > 0 &&
      `${course.lessonsCount} ${course.lessonsCount === 1 ? "clase" : "clases"}`,
    course.totalDurationS &&
      `${formatDuration(course.totalDurationS)} de contenido`,
  ].filter((item) => typeof item === "string");

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-16 lg:px-8 lg:pt-10">
      <CourseBreadcrumb
        courseTitle={course.title}
        courseHref={courseHref}
        current="Pago"
      />
      <h1 className="mt-6 mb-6 text-3xl font-semibold text-heading lg:mt-10 lg:mb-8">
        Finalizar compra
      </h1>

      <div className="grid items-start gap-6 lg:grid-cols-5 lg:gap-8">
        {/* En móvil el resumen va primero; en PC, a la derecha. */}
        <section
          aria-labelledby="resumen"
          className="overflow-hidden rounded-lg border bg-card lg:order-last lg:col-span-2"
        >
          <CourseCover course={course} />
          <div className="p-4 sm:p-6">
            <h2 id="resumen" className="text-sm text-muted-foreground">
              Resumen de tu compra
            </h2>
            <p className="mt-1 text-lg font-semibold text-heading">
              {course.title}
            </p>
            {course.instructor && (
              <p className="mt-1 text-gray-base">
                Por {course.instructor.name}
              </p>
            )}
            <ul className="mt-5 space-y-3">
              {included.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-gray-dark"
                >
                  <Check className="size-4 text-primary-dark" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            {price && (
              <p className="mt-6 flex items-baseline justify-between gap-4 border-t pt-5">
                <span className="font-semibold text-gray-dark">Total</span>
                <span className="text-2xl font-semibold text-heading">
                  {price}
                </span>
              </p>
            )}
          </div>
        </section>

        <section
          aria-labelledby="pago"
          className="rounded-lg border bg-card p-4 sm:p-6 lg:col-span-3"
        >
          <h2 id="pago" className="text-xl font-semibold text-heading">
            Método de pago
          </h2>
          {/* Fase 3: el formulario de Stripe sustituye a este aviso. */}
          <div className="mt-5 flex flex-col items-center rounded-lg bg-primary/5 px-6 py-12 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary-dark">
              <CreditCard className="size-6" strokeWidth={1.5} aria-hidden />
            </span>
            <p className="mt-4 text-lg font-semibold text-heading">
              El pago estará disponible muy pronto
            </p>
            <p className="mt-2 max-w-sm text-gray-base">
              Estamos preparando el nuevo sistema de pago. Muy pronto podrás
              comprar el curso desde aquí.
            </p>
            <Button asChild variant="outline" className="mt-6 bg-card">
              <Link href={courseHref}>Volver al curso</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
