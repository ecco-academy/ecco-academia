import Link from "next/link";
import clsx from "clsx";
import {
  Empty,
  ORDER_STATUS,
  OrderStatusText,
  PageHeader,
  Pagination,
  readPage,
  StatList,
  Table,
} from "@/components/admin/page-parts";
import { formatDate, formatMonth, formatPrice } from "@/lib/format";
import { getRevenue, listOrders, PAGE_SIZE } from "@/lib/server/admin-people";
import type { OrderStatus } from "@/types/admin";

export const metadata = { title: "Ingresos" };

const isStatus = (value: unknown): value is OrderStatus =>
  typeof value === "string" && Object.hasOwn(ORDER_STATUS, value);

export default async function RevenuePage({
  searchParams,
}: PageProps<"/admin/ingresos">) {
  const params = await searchParams;
  const status = isStatus(params.estado) ? params.estado : null;
  const page = readPage(params.pagina);
  const [months, { orders, total }] = await Promise.all([
    getRevenue(),
    listOrders(status, page),
  ]);

  // Cada moneda por separado: sumarlas entre sí no significaría nada.
  const totals = [...new Set(months.map((m) => m.currency))].map((currency) => {
    const rows = months.filter((m) => m.currency === currency);
    const sum = (key: "netCents" | "refundedCents" | "orders") =>
      rows.reduce((acc, row) => acc + row[key], 0);
    return {
      currency,
      net: sum("netCents"),
      refunded: sum("refundedCents"),
      orders: sum("orders"),
    };
  });

  const href = (next: { estado: OrderStatus | null; pagina?: number }) => {
    const query = new URLSearchParams();
    if (next.estado) query.set("estado", next.estado);
    if (next.pagina) query.set("pagina", String(next.pagina));
    return `/admin/ingresos${query.size ? `?${query}` : ""}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Ingresos" />

      {totals.length === 0 ? (
        <Empty>
          Todavía no hay ventas. Aparecerán aquí cuando se conecte el pago.
        </Empty>
      ) : (
        <>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
            <div className="space-y-5">
              {totals.map((t) => (
                <StatList
                  key={t.currency}
                  title={`Total en ${t.currency}`}
                  items={[
                    { label: "Neto", value: formatPrice(t.net, t.currency) },
                    { label: "Ventas", value: t.orders },
                    {
                      label: "Reembolsado",
                      value: formatPrice(t.refunded, t.currency),
                    },
                  ]}
                />
              ))}
              <p className="px-1 text-sm text-gray-base">
                Ventas cobradas menos reembolsos, antes de comisiones e
                impuestos.
              </p>
            </div>
            <Table
              title="Por mes"
              head={["Mes", "Ventas", "Bruto", "Reembolsos", "Neto"]}
            >
              {months.map((m) => (
                <tr key={m.month + m.currency} className="tabular-nums">
                  <td className="whitespace-nowrap first-letter:uppercase">
                    {formatMonth(m.month)}
                  </td>
                  <td>{m.orders}</td>
                  <td>{formatPrice(m.grossCents, m.currency)}</td>
                  <td>{formatPrice(m.refundedCents, m.currency)}</td>
                  <td className="font-semibold text-gray-dark">
                    {formatPrice(m.netCents, m.currency)}
                  </td>
                </tr>
              ))}
            </Table>
          </div>
        </>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-heading">Pedidos</h2>
        <nav aria-label="Filtrar pedidos" className="flex flex-wrap gap-2">
          {[null, ...(Object.keys(ORDER_STATUS) as OrderStatus[])].map((s) => (
            <Link
              key={s ?? "todos"}
              href={href({ estado: s })}
              aria-current={s === status ? "true" : undefined}
              className={clsx(
                "rounded-full border px-3 py-1 text-sm",
                s === status
                  ? "border-neutral-300 bg-neutral-200/80 font-medium text-heading"
                  : "bg-white text-gray-base hover:bg-gray-100",
              )}
            >
              {s ? ORDER_STATUS[s][1] : "Todos"}
            </Link>
          ))}
        </nav>
        {orders.length === 0 ? (
          <Empty>No hay pedidos{status && " con ese estado"}.</Empty>
        ) : (
          <Table head={["Fecha", "Cliente", "Curso", "Importe", "Estado", ""]}>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="whitespace-nowrap">{formatDate(o.date)}</td>
                <td>
                  {o.userId ? (
                    <Link
                      href={`/admin/usuarios/${o.userId}`}
                      className="font-medium text-gray-dark hover:underline"
                    >
                      {o.email}
                    </Link>
                  ) : (
                    o.email
                  )}
                </td>
                <td>{o.product}</td>
                <td className="whitespace-nowrap tabular-nums">
                  {formatPrice(o.amountCents, o.currency)}
                  {o.refundedCents > 0 && (
                    <span className="block text-gray-base">
                      − {formatPrice(o.refundedCents, o.currency)}
                    </span>
                  )}
                </td>
                <td>
                  <OrderStatusText status={o.status} />
                </td>
                <td>
                  {o.receiptUrl?.startsWith("https://") && (
                    <a
                      href={o.receiptUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary-deep underline underline-offset-2"
                    >
                      Recibo
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          href={(p) => href({ estado: status, pagina: p })}
        />
      </section>
    </div>
  );
}
