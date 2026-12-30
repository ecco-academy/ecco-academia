import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AdminForm } from "@/components/admin/admin-form";
import {
  CheckboxField,
  SelectField,
  TextareaField,
  TextField,
} from "@/components/admin/fields";
import { ImageField } from "@/components/admin/image-field";
import { ModuleCard } from "@/components/admin/module-card";
import {
  ContentStatusText,
  PageHeader,
  Panel,
} from "@/components/admin/page-parts";
import { Button } from "@/components/ui/button";
import { getAdminCourse, listInstructors } from "@/lib/server/admin-content";
import { createModule, updateCourse } from "../actions";

export const metadata = { title: "Editar curso" };

const CURRENCIES = ["USD", "EUR", "MXN", "COP", "ARS", "CLP", "PEN"];

export default async function EditCoursePage({
  params,
}: PageProps<"/admin/contenido/[productId]">) {
  const { productId } = await params;
  const [course, instructors] = await Promise.all([
    getAdminCourse(productId),
    listInstructors(),
  ]);
  if (!course) notFound();

  const currency = course.price?.currency ?? "USD";

  return (
    <div className="space-y-5">
      <PageHeader
        title={course.title}
        description={<ContentStatusText status={course.status} />}
        back={{ href: "/admin/contenido", label: "Contenido" }}
      >
        {course.status === "published" && (
          <Button asChild variant="outline" size="sm">
            <Link href={`/courses/${course.slug}/details`} target="_blank">
              Ver en la web
              <ExternalLink aria-hidden />
            </Link>
          </Button>
        )}
      </PageHeader>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
        <section className="space-y-3">
          {course.modules.map((module, i) => (
            <ModuleCard
              key={module.id}
              productId={course.productId}
              module={module}
              number={i + 1}
            />
          ))}
          <Panel title="Añadir módulo">
            <AdminForm
              action={createModule.bind(null, course.courseId)}
              submitLabel="Añadir módulo"
              resetOnSuccess
            >
              <TextField label="Título" name="title" required maxLength={200} />
              <TextareaField
                label="Descripción (opcional)"
                name="description"
                rows={2}
                maxLength={5000}
              />
            </AdminForm>
          </Panel>
        </section>

        <Panel title="Datos del curso">
          <AdminForm
            action={updateCourse.bind(null, course.productId)}
            submitLabel="Guardar curso"
          >
            <TextField
              label="Título"
              name="title"
              required
              maxLength={200}
              defaultValue={course.title}
              hint={`Dirección: /courses/${course.slug}`}
            />
            <TextareaField
              label="Descripción corta"
              name="short_description"
              rows={2}
              maxLength={300}
              defaultValue={course.shortDescription ?? ""}
              hint="Aparece en la tarjeta del curso."
            />
            <TextareaField
              label="Descripción"
              name="description"
              rows={5}
              maxLength={5000}
              defaultValue={course.description ?? ""}
            />
            <TextareaField
              label="Qué vas a aprender"
              name="learning_outcomes"
              rows={7}
              maxLength={2000}
              defaultValue={course.learningOutcomes.join("\n")}
              hint="Una frase por línea."
            />
            <ImageField
              label="Portada"
              name="cover_url"
              folder="portadas"
              defaultValue={course.coverUrl}
              previewClassName="aspect-[2/1] w-48"
              hint="El doble de ancha que de alta, por ejemplo 1600 × 800. Sin imagen, se usa la que trae la web."
            />
            <TextField
              label="Vídeo de presentación (YouTube)"
              name="trailer"
              maxLength={200}
              defaultValue={
                course.trailerYoutubeId
                  ? `https://youtu.be/${course.trailerYoutubeId}`
                  : ""
              }
              placeholder="https://youtu.be/…"
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                label="Nivel"
                name="level"
                defaultValue={course.level ?? ""}
                options={[
                  { value: "", label: "Todos" },
                  { value: "beginner", label: "Principiante" },
                  { value: "intermediate", label: "Intermedio" },
                  { value: "advanced", label: "Avanzado" },
                ]}
              />
              <SelectField
                label="Instructor"
                name="instructor_id"
                defaultValue={course.instructorId ?? ""}
                options={[
                  { value: "", label: "Sin instructor" },
                  ...instructors.map((i) => ({ value: i.id, label: i.name })),
                ]}
              />
              <TextField
                label="Precio"
                name="price"
                maxLength={12}
                inputMode="decimal"
                defaultValue={
                  course.price
                    ? (course.price.amountCents / 100)
                        .toFixed(2)
                        .replace(".", ",")
                        .replace(/,00$/, "")
                    : ""
                }
                hint="Quien ya compró conserva el precio que pagó."
              />
              <SelectField
                label="Moneda"
                name="currency"
                defaultValue={currency}
                options={[...new Set([...CURRENCIES, currency])].map((c) => ({
                  value: c,
                  label: c,
                }))}
              />
            </div>
            <SelectField
              label="Estado"
              name="status"
              defaultValue={course.status}
              options={[
                { value: "draft", label: "Borrador" },
                { value: "published", label: "Publicado" },
                { value: "archived", label: "Archivado" },
              ]}
              hint="Los alumnos solo ven las clases publicadas de un curso publicado. En borrador o archivado tampoco entran los alumnos que ya lo compraron."
            />
            <CheckboxField
              label="Mostrar en la portada"
              name="is_featured"
              defaultChecked={course.isFeatured}
            />
          </AdminForm>
        </Panel>
      </div>
    </div>
  );
}
