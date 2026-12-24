import type { Database } from "@/types/database";

export type ContentStatus = Database["public"]["Enums"]["content_status"];
export type OrderStatus = Database["public"]["Enums"]["order_status"];

/** Lo que devuelve toda acción del panel. */
export type ActionResult =
  | { ok: true; message?: string; redirectTo?: string }
  | { ok: false; error: string };
