import Link from "next/link";
import { getAdminOverview } from "@/lib/server/admin";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// El template del layout solo aplica a segmentos hijos, no a esta página.
export const metadata = { title: { absolute: "Resumen · Admin Ecco" } };

export default async function AdminHomePage() {
  const o = await getAdminOverview();

  const stats = [
    { label: "Alumnos registrados", value: o.students },
    { label: "Con acceso vigente", value: o.studentsWithAccess },
    { label: "Lecciones publicadas", value: o.publishedLessons },
    { label: "Lecciones en borrador", value: o.draftLessons },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl lg:text-3xl font-bold text-heading">Resumen</h1>
        <p className="text-gray-base mt-1">Estado de la academia ahora mismo.</p>
      </header>

      <section aria-label="Cifras" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{s.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </section>

      {o.lessonsWithoutVideo > 0 && (
        <p className="rounded-lg bg-secondary/15 text-gray-dark px-4 py-3 text-sm">
          {o.lessonsWithoutVideo === 1
            ? "1 lección no tiene video todavía."
            : `${o.lessonsWithoutVideo} lecciones no tienen video todavía.`}{" "}
          La subida de videos llega con la gestión de contenido.
        </p>
      )}

      <section className="text-sm text-gray-base">
        <p>
          Próximamente: gestión de contenido, usuarios e ingresos. Mientras tanto, la{" "}
          <Link href="/home" className="underline underline-offset-2 text-gray-dark">
            academia pública
          </Link>{" "}
          muestra {o.publishedProducts === 1 ? "1 producto publicado" : `${o.publishedProducts} productos publicados`}.
        </p>
      </section>
    </div>
  );
}
