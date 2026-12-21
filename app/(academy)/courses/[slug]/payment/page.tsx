import { notFound } from "next/navigation";
import { getCourseBySlug } from "@/lib/server/catalog";
import { CourseBreadcrumb } from "@/components/course-breadcrumb";
import { Alert } from "@/components/ui/alert";
import { formatPrice } from "@/lib/format";

export default async function CoursePaymentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // La sesión la exige proxy.ts; aquí solo se pinta la página.
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  return (
    <div className="max-w-screen-full mx-auto pt-6 lg:pt-10 px-4 lg:px-8">
      <CourseBreadcrumb
        courseTitle={course.title}
        courseHref={`/courses/${course.slug}/details`}
        current="Pago"
        className="mb-8 lg:mb-12"
      />
      <div className="max-w-2xl mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-heading">{course.title}</h1>
        {course.price && (
          <p className="text-3xl font-semibold text-gray-dark">
            {formatPrice(course.price.amountCents, course.price.currency)}
          </p>
        )}
        {/* Fase 3: aquí irá el botón que abre Stripe Checkout. */}
        <Alert>
          Estamos preparando el nuevo sistema de pago. Muy pronto podrás comprar
          el curso desde aquí.
        </Alert>
      </div>
    </div>
  );
}
