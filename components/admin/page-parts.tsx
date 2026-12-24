import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/utils";
import type { ContentStatus, OrderStatus } from "@/types/admin";

export function PageHeader({
  title,
  description,
  back,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  /** Botones a la derecha. */
  children?: React.ReactNode;
}) {
  return (
    <header className="-mx-4 border-b px-4 lg:-mx-6 lg:px-6">
      {/* Barra superior: volver, título centrado y acciones. */}
      <div className="flex min-h-[53px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div
          className={cn(
            "min-w-0 basis-full lg:basis-auto",
            !back && "hidden lg:block",
          )}
        >
          {back && (
            <Link
              href={back.href}
              className="flex w-fit max-w-full items-center gap-1 text-sm text-gray-base hover:text-heading"
            >
              <ChevronLeft className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{back.label}</span>
            </Link>
          )}
        </div>
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-sm lg:max-w-xl lg:justify-center">
          <h1 className="font-semibold text-heading">{title}</h1>
          {description && <div className="text-gray-base">{description}</div>}
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">{children}</div>
      </div>
    </header>
  );
}

export function Panel({
  title,
  description,
  className,
  children,
}: {
  title?: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("rounded-md border bg-card p-4", className)}>
      {title && <h2 className="text-sm font-semibold text-heading">{title}</h2>}
      {description && (
        <p className="mt-1 text-sm text-gray-base">{description}</p>
      )}
      <div className={cn(title && "mt-4")}>{children}</div>
    </section>
  );
}

const TONES = {
  neutral: "bg-neutral-700",
  muted: "bg-neutral-300",
  red: "bg-red-600",
};

/** Estado como texto con un punto. Solo los errores llevan color. */
export function Status({
  tone,
  children,
}: {
  tone: keyof typeof TONES;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-gray-base">
      <span aria-hidden className={cn("size-1.5 rounded-full", TONES[tone])} />
      {children}
    </span>
  );
}

const CONTENT_STATUS = {
  draft: ["muted", "Borrador"],
  published: ["neutral", "Publicado"],
  archived: ["muted", "Archivado"],
} as const;

export function ContentStatusText({ status }: { status: ContentStatus }) {
  const [tone, label] = CONTENT_STATUS[status];
  return <Status tone={tone}>{label}</Status>;
}

export const ORDER_STATUS = {
  paid: ["neutral", "Pagado"],
  pending: ["muted", "Pendiente"],
  refunded: ["muted", "Reembolsado"],
  partially_refunded: ["muted", "Reembolso parcial"],
  failed: ["red", "Fallido"],
} as const satisfies Record<OrderStatus, readonly [keyof typeof TONES, string]>;

export function OrderStatusText({ status }: { status: OrderStatus }) {
  const [tone, label] = ORDER_STATUS[status];
  return <Status tone={tone}>{label}</Status>;
}

/** Tabla que se desplaza en horizontal en pantallas estrechas. */
export function Table({
  title,
  head,
  children,
}: {
  title?: string;
  head: React.ReactNode[];
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-md border bg-card">
      {title && <CardHeading>{title}</CardHeading>}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm [&_td]:px-4 [&_td]:py-2.5 [&_th]:px-4 [&_th]:py-2">
          <thead className="border-b text-xs text-gray-base">
            <tr>
              {head.map((label, i) => (
                <th
                  key={i}
                  scope="col"
                  className="font-medium whitespace-nowrap"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">{children}</tbody>
        </table>
      </div>
    </section>
  );
}

function CardHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="px-4 pt-4 pb-2 text-sm font-semibold text-heading">
      {children}
    </h2>
  );
}

/** Tarjeta sin datos. */
export function Empty({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border bg-card">
      {title && <CardHeading>{title}</CardHeading>}
      <p className="px-4 py-10 text-center text-sm text-gray-base">
        {children}
      </p>
    </section>
  );
}

/** Cifra principal con una línea de contexto. */
export function StatTile({
  label,
  value,
  note,
  href,
}: {
  label: string;
  value: React.ReactNode;
  note: string;
  href: string;
}) {
  return (
    <div className="relative rounded-md border bg-card p-4 text-sm transition-colors hover:border-neutral-400">
      <h2 className="text-gray-base">
        <Link href={href} className="after:absolute after:inset-0">
          {label}
        </Link>
      </h2>
      <p className="mt-2 text-2xl font-semibold text-heading">{value}</p>
      <p className="mt-1 text-gray-base">{note}</p>
    </div>
  );
}

/** Tarjeta compacta de cifras, una por fila. */
export function StatList({
  title,
  items,
}: {
  title: string;
  items: { label: string; value: React.ReactNode; href?: string }[];
}) {
  return (
    <section className="rounded-md border bg-card">
      <h2 className="border-b px-4 py-2.5 text-sm text-gray-base">{title}</h2>
      <dl className="py-2">
        {items.map(({ label, value, href }) => (
          <div
            key={label}
            className={cn(
              "relative flex items-center justify-between gap-4 px-4 py-1.5 text-sm",
              href && "hover:bg-neutral-50",
            )}
          >
            <dt className="text-gray-dark">
              {href ? (
                <Link href={href} className="after:absolute after:inset-0">
                  {label}
                </Link>
              ) : (
                label
              )}
            </dt>
            <dd className="font-medium text-heading tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Pagination({
  page,
  pageSize,
  total,
  href,
}: {
  page: number;
  pageSize: number;
  total: number;
  href: (page: number) => string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages === 1 && page === 1) return null;
  return (
    <nav
      aria-label="Páginas"
      className="flex items-center justify-between gap-4 text-sm text-gray-base"
    >
      <span>
        Página {page} de {pages}
      </span>
      <div className="flex gap-2">
        {page > 1 && (
          <Button asChild variant="outline" size="sm">
            <Link href={href(Math.min(page - 1, pages))}>Anterior</Link>
          </Button>
        )}
        {page < pages && (
          <Button asChild variant="outline" size="sm">
            <Link href={href(page + 1)}>Siguiente</Link>
          </Button>
        )}
      </div>
    </nav>
  );
}

/** Número de página de la URL; cualquier cosa rara es la primera. */
export function readPage(value: string | string[] | undefined): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 && page < 100_000 ? page : 1;
}
