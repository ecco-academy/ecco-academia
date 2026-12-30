"use server";

import { z } from "zod";
import {
  AdminError,
  adminAction,
  optional,
  unwrap,
  uuid,
} from "@/lib/server/admin-action";
import type { ActionResult } from "@/types/admin";

const grantSchema = z.object({
  product_id: uuid,
  ends_on: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "La fecha no es válida."),
  note: optional(300),
});

/** Da acceso a mano (cortesía, pago por otra vía…). No crea ningún pedido. */
export async function grantAccess(
  userId: string,
  form: FormData,
): Promise<ActionResult> {
  return adminAction(async (db, admin) => {
    const user_id = uuid.parse(userId);
    const input = grantSchema.parse(Object.fromEntries(form));
    // Vale hasta que acaba ese día.
    const endsAt = input.ends_on
      ? new Date(`${input.ends_on}T23:59:59Z`)
      : null;
    if (endsAt && !(endsAt.getTime() > Date.now()))
      throw new AdminError("La fecha de fin ya ha pasado.");

    // Un acceso caducado sigue contando como activo para el índice único: se
    // cierra antes de dar el nuevo.
    const open = unwrap(
      await db
        .from("entitlements")
        .select("id, ends_at")
        .eq("user_id", user_id)
        .eq("product_id", input.product_id)
        .is("revoked_at", null),
    );
    const now = new Date();
    if (open.some((e) => !e.ends_at || new Date(e.ends_at) > now))
      throw new AdminError("Ya tiene acceso a este curso.");
    for (const expired of open)
      unwrap(
        await db
          .from("entitlements")
          .update({ revoked_at: now.toISOString() })
          .eq("id", expired.id)
          .select("id")
          .single(),
      );

    unwrap(
      await db
        .from("entitlements")
        .insert({
          user_id,
          product_id: input.product_id,
          source: "manual",
          granted_by: admin.id,
          ends_at: endsAt?.toISOString() ?? null,
          note: input.note,
        })
        .select("id")
        .single(),
      { "23505": "Ya tiene acceso a este curso." },
    );
    return { message: "Acceso concedido." };
  });
}

export async function revokeAccess(
  entitlementId: string,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    unwrap(
      await db
        .from("entitlements")
        .update({ revoked_at: new Date().toISOString() })
        .eq("id", uuid.parse(entitlementId))
        .is("revoked_at", null)
        .select("id")
        .single(),
    );
    return { message: "Acceso retirado." };
  });
}
