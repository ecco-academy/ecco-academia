import { notFound } from "next/navigation";
import Link from "next/link";
import { PlayCircle, ShoppingCart } from "lucide-react";
import { getCourseBySlug } from "@/lib/server/catalog";
import { formatDuration } from "@/lib/format";
import { CourseBreadcrumb } from "@/components/course-breadcrumb";
import { CourseDetailsCard } from "@/components/course-details-card";
import { CoursePriceCard } from "@/components/course-price-card";
import { InstructorDetails } from "@/components/instructor-details";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  return (
    <div className="max-w-screen-full mx-auto pt-16 lg:pt-20 px-4 pb-16">
      <CourseBreadcrumb courseTitle={course.title} />
      <div className="flex flex-col lg:grid lg:grid-cols-3 gap-8 pt-2 mt-4 md:mt-6">
        <div className="col-span-2">
          {/* Fase 2: aquí irá el video de presentación (Mux). */}
          <div className="w-full rounded-xl overflow-hidden h-[228px] md:h-[391px] mb-4 bg-gradient-to-br from-primary/30 to-primary-dark/40 flex items-end">
            {course.coverUrl ? (
              <Image
                src={course.coverUrl}
                alt={course.title}
                width={900}
                height={500}
                className="w-full h-full object-cover"
              />
            ) : (
              <p className="p-6 text-2xl md:text-4xl font-bold text-white drop-shadow">
                {course.title}
              </p>
            )}
          </div>

          <Tabs defaultValue="details" className="w-full">
            <TabsList className="gap-6 w-full">
              <TabsTrigger className="text-lg text-start px-0" value="details">
                Detalles
              </TabsTrigger>
              <TabsTrigger className="text-lg text-start px-0" value="modules">
                Temario
              </TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <h1 className="font-bold text-gray-dark text-[22px] lg:text-2xl mb-2">
                {course.title}
              </h1>
              <p className="text-gray-dark">{course.description}</p>
            </TabsContent>

            <TabsContent value="modules">
              {course.modules.length === 0 ? (
                <p className="text-gray-base">El temario se publicará pronto.</p>
              ) : (
                <Accordion type="single" collapsible defaultValue={course.modules[0].id}>
                  {course.modules.map((module, index) => (
                    <AccordionItem key={module.id} value={module.id}>
                      <AccordionTrigger className="bg-gray-200/60 px-5 mb-2 text-md">
                        <span className="text-gray-dark w-fit">
                          <span className="me-4 text-md font-bold">Módulo {index + 1}</span>
                          <span className="block md:inline font-normal">{module.title}</span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="text-md px-4">
                        <ul className="space-y-2">
                          {module.lessons.map((lesson) => (
                            <li key={lesson.id} className="flex items-center justify-between gap-4">
                              <span className="text-gray-dark text-sm font-semibold flex items-center gap-2">
                                {lesson.isPreview && (
                                  <PlayCircle size={14} className="text-primary-dark shrink-0" aria-hidden />
                                )}
                                {lesson.title}
                                {lesson.isPreview && (
                                  <span className="text-xs font-medium text-primary-dark">Gratis</span>
                                )}
                              </span>
                              {lesson.durationS != null && (
                                <span className="text-primary-dark text-sm font-semibold whitespace-nowrap">
                                  {formatDuration(lesson.durationS)}
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="col-span-1">
          <CourseDetailsCard
            className="mb-6"
            duration={course.totalDurationS != null ? formatDuration(course.totalDurationS) : undefined}
            level={course.level}
            lessonsCount={course.lessonsCount}
          >
            <Button asChild size={"lg"} className="w-full mt-4">
              <Link href={`/courses/${course.slug}/payment`}>
                <ShoppingCart strokeWidth={2.5} size={14} />
                <span className="text-sm">Comprar curso</span>
              </Link>
            </Button>
            <span className="text-xs text-center text-gray-base mt-2">
              Acceso de por vida desde la compra
            </span>
          </CourseDetailsCard>
          {course.instructor && (
            <InstructorDetails className="mb-6" instructor={course.instructor} />
          )}
          {course.price && (
            <CoursePriceCard
              className="mb-6"
              price={course.price}
              description="Curso completo con acceso a todos los módulos y lecciones."
            />
          )}
        </div>
      </div>
    </div>
  );
}
