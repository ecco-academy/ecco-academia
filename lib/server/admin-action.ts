import "server-only";
import { refresh } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin, type SessionUser } from "@/lib/server/auth";
import type { ActionResult } from "@/types/admin";

/** Error con un mensaje pensado para que lo lea el admin. */
export class AdminError extends Error {}

type Db = Awaited<ReturnType<typeof createClient>>;

/**
 * Envuelve toda acción del panel: exige rol admin, traduce los errores a algo
 * legible y actualiza la página. RLS repite la comprobación en la base de datos.
 */
export async function adminAction(
  run: (
    db: Db,
    admin: SessionUser,
  ) => Promise<Omit<ActionResult & { ok: true }, "ok"> | void>,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  try {
    const result = await run(await createClient(), admin);
    refresh();
    return { ok: true, ...result };
  } catch (error) {
    if (error instanceof AdminError) return { ok: false, error: error.message };
    if (error instanceof z.ZodError)
      return { ok: false, error: error.issues[0].message };
    console.error("Acción del panel:", error);
    return { ok: false, error: "No se pudo guardar. Vuelve a intentarlo." };
  }
}

interface DbError {
  code: string;
  message: string;
}

/** Devuelve los datos o lanza. Con `messages` se explica un código concreto. */
export function unwrap<T>(
  result: { data: T; error: DbError | null },
  messages: Record<string, string> = {},
): NonNullable<T> {
  const { data, error } = result;
  if (error) {
    if (messages[error.code]) throw new AdminError(messages[error.code]);
    // Columna inexistente: la web va por delante de la base de datos.
    if (error.code === "PGRST204")
      throw new AdminError(
        "Falta aplicar la última migración en la base de datos (npm run db:push).",
      );
    if (error.code === "PGRST116")
      throw new AdminError("Ya no existe. Recarga la página.");
    throw new Error(`${error.code}: ${error.message}`);
  }
  return data as NonNullable<T>;
}

export const uuid = z.string().uuid("Identificador no válido.");

/** Texto obligatorio. */
export const required = (label: string, max = 200) =>
  z
    .string({ message: `Falta ${label}.` })
    .trim()
    .min(1, `Falta ${label}.`)
    .max(max, `Es demasiado largo: ${label} admite ${max} caracteres.`);

/**
 * Texto con máximo. Los formularios envían los saltos de línea como \r\n: se
 * dejan en \n antes de contar, para que salga lo mismo que en el contador.
 */
export const text = (max: number) =>
  z
    .string()
    .transform((value) => value.replace(/\r\n/g, "\n").trim())
    .pipe(
      z
        .string()
        .max(max, `Hay un texto demasiado largo (máximo ${max} caracteres).`),
    );

/** Texto opcional: vacío se guarda como null. */
export const optional = (max = 5000) =>
  text(max).transform((value) => value || null);

/** Casilla: ausente en el formulario cuando no está marcada. */
export const checkbox = z
  .literal("on")
  .optional()
  .transform((value) => value === "on");

/** Imagen subida desde el panel (almacén «images») o archivo de /public. */
export const imageUrl = z
  .string()
  .trim()
  .refine(
    (url) =>
      url === "" ||
      /^\/[\w-][\w./-]*$/.test(url) ||
      url.startsWith(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL!.trim().replace(/\/$/, "")}/storage/v1/object/public/images/`,
      ),
    "La imagen no es válida. Súbela otra vez.",
  )
  .transform((url) => url || null);
