import Link from "next/link";
import { axisTicks } from "@/lib/chart";
import { formatMonth } from "@/lib/format";
import { cn } from "@/lib/utils/utils";

export interface MonthValue {
  /** Primer día del mes en ISO. */
  month: string;
  value: number;
}

const shortMonth = new Intl.DateTimeFormat("es", {
  month: "short",
  timeZone: "UTC",
});

/**
 * Columnas por mes, una sola serie. Es HTML del servidor: el detalle de cada mes
 * sale con CSS al pasar el ratón o al llegar con el teclado.
 */
export function ColumnChart({
  title,
  total,
  href,
  hrefLabel,
  data,
  format,
  integers = false,
  empty,
}: {
  title: string;
  /** Resumen del periodo, a la derecha del título. */
  total: string;
  href: string;
  hrefLabel: string;
  data: MonthValue[];
  format: (value: number) => string;
  integers?: boolean;
  empty: string;
}) {
  const max = Math.max(0, ...data.map((d) => d.value));
  const ticks = axisTicks(max, integers);
  const top = ticks[ticks.length - 1];
  const peak = data.findLastIndex((d) => d.value === max);
  const share = (value: number) => (top ? (value / top) * 100 : 0);

  return (
    <section className="flex min-w-0 flex-col rounded-md border bg-card p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-heading">{title}</h2>
          <p className="mt-0.5 text-sm text-gray-base">{total}</p>
        </div>
        <Link
          href={href}
          className="shrink-0 text-sm text-gray-base underline-offset-2 hover:text-heading hover:underline"
        >
          {hrefLabel}
        </Link>
      </div>

      {max === 0 ? (
        <div className="mt-6 flex h-52 flex-col justify-between pb-6">
          <div className="border-t" />
          <div className="flex items-center gap-3">
            <div className="flex-1 border-t" />
            <p className="text-sm text-gray-base">{empty}</p>
            <div className="flex-1 border-t" />
          </div>
          <div className="border-t" />
        </div>
      ) : (
        <div className="mt-8 flex h-50 gap-3 text-xs text-gray-base">
          {/* Eje: la marca más ancha, invisible, reserva el sitio. */}
          <div aria-hidden className="relative mb-6 tabular-nums">
            {ticks.map((t) => (
              <span key={t} className="invisible block h-0 overflow-hidden">
                {format(t)}
              </span>
            ))}
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute right-0 translate-y-1/2 leading-none whitespace-nowrap"
                style={{ bottom: `${share(t)}%` }}
              >
                {format(t)}
              </span>
            ))}
          </div>
          <div className="relative flex-1">
            <div aria-hidden className="absolute inset-x-0 top-0 bottom-6">
              {ticks.map((t) => (
                <div
                  key={t}
                  className="absolute inset-x-0 border-t"
                  style={{ bottom: `${share(t)}%` }}
                />
              ))}
            </div>
            <ol className="absolute inset-0 flex">
              {data.map((d, i) => (
                <li
                  key={d.month}
                  tabIndex={0}
                  aria-label={`${formatMonth(d.month)}: ${format(d.value)}`}
                  className="group relative flex min-w-0 flex-1 flex-col rounded outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="relative flex flex-1 items-end justify-center px-px">
                    <div
                      className="relative w-full max-w-6 rounded-t bg-[#00a3b5] group-hover:bg-primary-deep group-focus:bg-primary-deep"
                      style={{ height: `${share(d.value)}%` }}
                    >
                      {/* Solo el máximo lleva cifra; el resto, el eje y el detalle. */}
                      {i === peak && (
                        <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 bg-card px-0.5 font-medium whitespace-nowrap text-heading group-hover:invisible group-focus:invisible">
                          {format(d.value)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-6 items-end justify-center leading-none",
                      // En móvil no caben doce nombres: uno sí y uno no.
                      (data.length - 1 - i) % 2 === 1 && "max-sm:invisible",
                    )}
                  >
                    {shortMonth.format(new Date(d.month))}
                  </span>
                  <div
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute z-10 hidden rounded-md border bg-white px-3 py-2 whitespace-nowrap shadow-md group-hover:block group-focus:block",
                      i < data.length / 2 ? "left-0" : "right-0",
                    )}
                    style={{ bottom: `calc(${share(d.value) * 0.88}% + 2rem)` }}
                  >
                    <p className="text-sm font-semibold text-heading">
                      {format(d.value)}
                    </p>
                    <p className="first-letter:uppercase">
                      {formatMonth(d.month)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
