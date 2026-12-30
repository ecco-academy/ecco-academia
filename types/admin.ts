import type { Database } from "@/types/database";

export type ContentStatus = Database["public"]["Enums"]["content_status"];
export type OrderStatus = Database["public"]["Enums"]["order_status"];

/** Lo que devuelve toda acción del panel. El mensaje y el error salen en un toast. */
export type ActionResult =
  | {
      ok: true;
      message?: string;
      redirectTo?: string;
      /** Subida de vídeo recién creada en Mux. */
      upload?: { id: string; url: string };
    }
  | { ok: false; error: string };
