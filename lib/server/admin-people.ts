import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin, type UserRole } from "@/lib/server/auth";
import type { OrderStatus } from "@/types/admin";

/** Usuarios, accesos, pedidos e ingresos para el panel. */

export const PAGE_SIZE = 25;

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
  lastSignInAt: string | null;
  progressPercent: number;
}

const toUser = (row: {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  last_sign_in_at: string | null;
  progress_percent: number;
}): AdminUser => ({
  id: row.id,
  email: row.email,
  fullName: row.full_name,
  role: row.role,
  createdAt: row.created_at,
  lastSignInAt: row.last_sign_in_at,
  progressPercent: row.progress_percent,
});

/** Condición «acceso vigente ahora»; la misma regla que has_access() en SQL. */
export function isCurrent(e: {
  revoked_at: string | null;
  starts_at: string;
  ends_at: string | null;
}): boolean {
  const now = Date.now();
  return (
    e.revoked_at === null &&
    Date.parse(e.starts_at) <= now &&
    (e.ends_at === null || Date.parse(e.ends_at) > now)
  );
}

export async function listUsers(
  search: string,
  page: number,
): Promise<{ users: (AdminUser & { hasAccess: boolean })[]; total: number }> {
  await requireAdmin();
  const supabase = await createClient();
  // % y _ son comodines en la búsqueda: se escapan para buscarlos tal cual.
  const term = search.trim().replace(/[\\%_]/g, "\\$&");
  const from = (page - 1) * PAGE_SIZE;
  const { data, error, count } = await supabase
    .rpc("admin_list_users", term ? { p_search: term } : {}, { count: "exact" })
    .range(from, from + PAGE_SIZE - 1);
  // PGRST103: la página pedida está más allá del final.
  if (error?.code === "PGRST103") return { users: [], total: count ?? 0 };
  if (error)
    throw new Error(`No se pudieron cargar los usuarios: ${error.message}`);

  const { data: access, error: accessError } = await supabase
    .from("entitlements")
    .select("user_id, revoked_at, starts_at, ends_at")
    .in(
      "user_id",
      data.map((u) => u.id),
    )
    .is("revoked_at", null);
  if (accessError)
    throw new Error(
      `No se pudieron cargar los accesos: ${accessError.message}`,
    );
  const withAccess = new Set(access.filter(isCurrent).map((e) => e.user_id));

  return {
    users: data.map((u) => ({ ...toUser(u), hasAccess: withAccess.has(u.id) })),
    total: count ?? data.length,
  };
}

/** Alumnos nuevos en cada mes, a partir del primer día (UTC) de cada uno. */
export async function countSignups(months: Date[]): Promise<number[]> {
  await requireAdmin();
  const supabase = await createClient();
  return Promise.all(
    months.map(async (month) => {
      const next = new Date(month);
      next.setUTCMonth(next.getUTCMonth() + 1);
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "student")
        .gte("created_at", month.toISOString())
        .lt("created_at", next.toISOString());
      if (error)
        throw new Error(
          `No se pudieron contar los registros: ${error.message}`,
        );
      return count ?? 0;
    }),
  );
}

export interface AdminAccess {
  id: string;
  product_id: string;
  source: "order" | "manual";
  starts_at: string;
  ends_at: string | null;
  revoked_at: string | null;
  note: string | null;
  products: { title: string; courses: { id: string } | null };
}

export interface AdminUserDetail extends AdminUser {
  access: AdminAccess[];
  orders: AdminOrder[];
  progress: {
    courseId: string;
    percent: number;
    completed: number;
    total: number;
  }[];
  lastActivityAt: string | null;
}

export async function getUserDetail(
  userId: string,
): Promise<AdminUserDetail | null> {
  await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return null;
  const supabase = await createClient();
  const [user, access, orders, progress, activity] = await Promise.all([
    supabase.rpc("admin_list_users", {}).eq("id", userId).maybeSingle(),
    supabase
      .from("entitlements")
      .select(
        "id, product_id, source, starts_at, ends_at, revoked_at, note, products ( title, courses ( id ) )",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .overrideTypes<AdminAccess[], { merge: false }>(),
    supabase
      .from("orders")
      .select(ORDER_COLUMNS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .overrideTypes<OrderRow[], { merge: false }>(),
    supabase
      .from("course_progress")
      .select("course_id, percent, completed_lessons, total_lessons")
      .eq("user_id", userId),
    supabase
      .from("lesson_progress")
      .select("updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(1),
  ]);
  for (const { error } of [user, access, orders, progress, activity])
    if (error)
      throw new Error(`No se pudo cargar el usuario: ${error.message}`);
  if (!user.data) return null;

  return {
    ...toUser(user.data),
    access: access.data ?? [],
    orders: (orders.data ?? []).map(toOrder),
    progress: (progress.data ?? []).map((p) => ({
      courseId: p.course_id,
      percent: p.percent ?? 0,
      completed: p.completed_lessons ?? 0,
      total: p.total_lessons ?? 0,
    })),
    lastActivityAt: activity.data?.[0]?.updated_at ?? null,
  };
}

// ---------------------------------------------------------------- ventas ---

const ORDER_COLUMNS =
  "id, user_id, customer_email, amount_cents, refunded_cents, currency, status, receipt_url, paid_at, created_at, products ( title )";

interface OrderRow {
  id: string;
  user_id: string | null;
  customer_email: string;
  amount_cents: number;
  refunded_cents: number;
  currency: string;
  status: OrderStatus;
  receipt_url: string | null;
  paid_at: string | null;
  created_at: string;
  products: { title: string };
}

export interface AdminOrder {
  id: string;
  userId: string | null;
  email: string;
  product: string;
  amountCents: number;
  refundedCents: number;
  currency: string;
  status: OrderStatus;
  receiptUrl: string | null;
  /** Fecha de pago o, si no se ha pagado, de creación. */
  date: string;
}

const toOrder = (row: OrderRow): AdminOrder => ({
  id: row.id,
  userId: row.user_id,
  email: row.customer_email,
  product: row.products.title,
  amountCents: row.amount_cents,
  refundedCents: row.refunded_cents,
  currency: row.currency,
  status: row.status,
  receiptUrl: row.receipt_url,
  date: row.paid_at ?? row.created_at,
});

export async function listOrders(
  status: OrderStatus | null,
  page: number,
  pageSize = PAGE_SIZE,
): Promise<{ orders: AdminOrder[]; total: number }> {
  await requireAdmin();
  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select(ORDER_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (status) query = query.eq("status", status);
  const { data, error, count } = await query.overrideTypes<
    OrderRow[],
    { merge: false }
  >();
  if (error?.code === "PGRST103") return { orders: [], total: count ?? 0 };
  if (error)
    throw new Error(`No se pudieron cargar los pedidos: ${error.message}`);
  return { orders: data.map(toOrder), total: count ?? data.length };
}

export interface MonthRevenue {
  /** Primer día del mes, en UTC. */
  month: string;
  currency: string;
  orders: number;
  grossCents: number;
  refundedCents: number;
  netCents: number;
}

/** Ingresos por mes y moneda, del más reciente al más antiguo. */
export async function getRevenue(): Promise<MonthRevenue[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("revenue_monthly")
    .select("*")
    .order("month", { ascending: false })
    .order("currency");
  if (error)
    throw new Error(`No se pudieron cargar los ingresos: ${error.message}`);
  return data.map((r) => ({
    month: r.month ?? "",
    currency: r.currency,
    orders: r.orders ?? 0,
    grossCents: r.gross_cents ?? 0,
    refundedCents: r.refunded_cents ?? 0,
    netCents: r.net_cents ?? 0,
  }));
}
