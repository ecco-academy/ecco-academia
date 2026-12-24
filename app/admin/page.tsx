import Link from "next/link";
import { ColumnChart } from "@/components/admin/column-chart";
import { CourseGrid } from "@/components/admin/course-grid";
import {
  Empty,
  OrderStatusText,
  PageHeader,
  StatTile,
  Table,
} from "@/components/admin/page-parts";
import { lastMonths } from "@/lib/chart";
import { formatDate, formatPrice } from "@/lib/format";
import { getAdminOverview } from "@/lib/server/admin";
import { listAdminCourses } from "@/lib/server/admin-content";
import {
  countSignups,
  getRevenue,
  listOrders,
  listUsers,
} from "@/lib/server/admin-people";

// El template del layout solo aplica a segmentos hijos, no a esta página.
export const metadata = { title: { absolute: "Resumen · Admin Ecco" } };

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export default async function AdminHomePage() {
  const months = lastMonths(12);
  const [courses, overview, revenue, signups, { users }, { orders }] =
    await Promise.all([
      listAdminCourses(),
      getAdminOverview(),
      getRevenue(),
      countSignups(months),
      listUsers("", 1),
      listOrders("paid", 1, 5),
    ]);

  // «2026-12»: así se emparejan los meses sin depender del formato de la fecha.
  const key = (month: string) => month.slice(0, 7);
  const keys = months.map((m) => key(m.toISOString()));
  const inRange = revenue.filter((r) => keys.includes(key(r.month)));
  const thisMonth = inRange.filter((r) => key(r.month) === keys.at(-1));

  // La gráfica es de una moneda: la de más ventas. Sumar monedas no tiene sentido.
  const sales = new Map<string, number>();
  for (const r of inRange)
    sales.set(r.currency, (sales.get(r.currency) ?? 0) + r.orders);
  const [currency = "USD", ...otherCurrencies] = [...sales]
    .sort((a, b) => b[1] - a[1])
    .map(([code]) => code);
  const income = keys.map((k, i) => ({
    month: months[i].toISOString(),
    value:
      (inRange.find((r) => r.currency === currency && key(r.month) === k)
        ?.netCents ?? 0) / 100,
  }));
  const incomeTotal = income.reduce((sum, m) => sum + m.value, 0);
  const signupsTotal = signups.reduce((sum, n) => sum + n, 0);
  const wholeMoney = new Intl.NumberFormat("es", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const notReady = [
    overview.lessonsWithoutVideo > 0 &&
      `${overview.lessonsWithoutVideo} sin vídeo`,
    overview.draftLessons > 0 && `${overview.draftLessons} en borrador`,
  ].filter(Boolean);

  return (
    <div className="space-y-5">
      <PageHeader title="Resumen" />

      <section
        aria-label="Cifras"
        className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4"
      >
        <StatTile
          label="Ingresos netos del mes"
          value={
            thisMonth
              .map((r) => formatPrice(r.netCents, r.currency))
              .join(" + ") || formatPrice(0, currency)
          }
          note={plural(
            thisMonth.reduce((sum, r) => sum + r.orders, 0),
            "venta",
            "ventas",
          )}
          href="/admin/ingresos"
        />
        <StatTile
          label="Alumnos registrados"
          value={overview.students}
          note={plural(
            signups.at(-1) ?? 0,
            "nuevo este mes",
            "nuevos este mes",
          )}
          href="/admin/usuarios"
        />
        <StatTile
          label="Accesos vigentes"
          value={overview.studentsWithAccess}
          note="Compras y accesos manuales"
          href="/admin/usuarios"
        />
        <StatTile
          label="Clases publicadas"
          value={overview.publishedLessons}
          note={notReady.join(" · ") || "Todo listo"}
          href="/admin/contenido"
        />
      </section>

      {/* Cada tabla queda debajo de la gráfica de lo mismo. */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ColumnChart
          title={`Ingresos netos (${currency})`}
          total={
            `${formatPrice(Math.round(incomeTotal * 100), currency)} en 12 meses` +
            (otherCurrencies.length > 0
              ? ` · también hay ventas en ${otherCurrencies.join(", ")}`
              : "")
          }
          href="/admin/ingresos"
          hrefLabel="Ver ingresos"
          data={income}
          format={(value) => wholeMoney.format(value)}
          empty="Todavía no hay ventas"
        />
        <ColumnChart
          title="Alumnos nuevos"
          total={`${signupsTotal} en 12 meses`}
          href="/admin/usuarios"
          hrefLabel="Ver usuarios"
          data={keys.map((_, i) => ({
            month: months[i].toISOString(),
            value: signups[i],
          }))}
          format={(value) => value.toLocaleString("es")}
          integers
          empty="Todavía no hay registros"
        />
        {orders.length === 0 ? (
          <Empty title="Últimas ventas">Todavía no hay ventas.</Empty>
        ) : (
          <Table title="Últimas ventas" head={["Cliente", "Importe", "Estado"]}>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>
                  {o.email}
                  <span className="block text-gray-base">
                    {formatDate(o.date)}
                  </span>
                </td>
                <td className="whitespace-nowrap tabular-nums">
                  {formatPrice(o.amountCents, o.currency)}
                </td>
                <td>
                  <OrderStatusText status={o.status} />
                </td>
              </tr>
            ))}
          </Table>
        )}
        <Table title="Últimos registros" head={["Usuario", "Alta"]}>
          {users.slice(0, 5).map((u) => (
            <tr key={u.id}>
              <td>
                <Link
                  href={`/admin/usuarios/${u.id}`}
                  className="font-medium text-gray-dark hover:underline"
                >
                  {u.fullName || u.email}
                </Link>
                <span className="block text-gray-base">{u.email}</span>
              </td>
              <td className="whitespace-nowrap">{formatDate(u.createdAt)}</td>
            </tr>
          ))}
        </Table>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-heading">Cursos</h2>
        {courses.length === 0 ? (
          <Empty>Todavía no hay cursos.</Empty>
        ) : (
          <CourseGrid courses={courses} />
        )}
      </section>
    </div>
  );
}
