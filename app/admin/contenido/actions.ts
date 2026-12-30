"use server";

import { z } from "zod";
import {
  neighbours,
  parsePrice,
  parseTimecode,
  parseYoutubeId,
} from "@/lib/admin-input";
import { slugify } from "@/lib/format";
import {
  AdminError,
  adminAction,
  checkbox,
  imageUrl,
  optional,
  required,
  text,
  unwrap,
  uuid,
} from "@/lib/server/admin-action";
import { deleteMuxAsset } from "@/lib/server/mux";
import type { ActionResult } from "@/types/admin";
import { createClient } from "@/lib/supabase/server";

type Db = Awaited<ReturnType<typeof createClient>>;

const status = z.enum(["draft", "published", "archived"], {
  message: "Elige un estado.",
});

/** Texto opcional que, si se rellena, debe poder leerse con `parse`. */
const parsed = <T>(
  max: number,
  parse: (text: string) => T | undefined,
  message: string,
) =>
  text(max).transform((input, ctx) => {
    if (!input) return null;
    const value = parse(input);
    if (value === undefined) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message });
      return z.NEVER;
    }
    return value;
  });

// ------------------------------------------------------------------ curso ---

export async function createCourse(form: FormData): Promise<ActionResult> {
  return adminAction(async (db) => {
    const input = z
      .object({ title: required("el título"), slug: text(100) })
      .parse(Object.fromEntries(form));
    const slug = slugify(input.slug || input.title);
    if (!slug) throw new AdminError("La dirección necesita letras o números.");

    const product = unwrap(
      await db
        .from("products")
        .insert({ kind: "course", title: input.title, slug })
        .select("id")
        .single(),
      { "23505": `Ya hay un curso con la dirección «${slug}». Elige otra.` },
    );
    const course = await db.from("courses").insert({ product_id: product.id });
    if (course.error) {
      await db.from("products").delete().eq("id", product.id);
      throw new Error(course.error.message);
    }
    return {
      message: "Curso creado.",
      redirectTo: `/admin/contenido/${product.id}`,
    };
  });
}

const courseSchema = z.object({
  title: required("el título"),
  short_description: optional(300),
  description: optional(),
  learning_outcomes: text(2000).transform((lines) =>
    lines
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  ),
  level: z
    .enum(["", "beginner", "intermediate", "advanced"])
    .transform((v) => v || null),
  instructor_id: z.union([z.literal("").transform(() => null), uuid]),
  trailer: parsed(
    200,
    parseYoutubeId,
    "El vídeo de presentación debe ser un enlace de YouTube.",
  ),
  cover_url: imageUrl,
  price: parsed(
    12,
    parsePrice,
    "Escribe el precio solo con números, por ejemplo 97 o 97,50.",
  ),
  currency: z.string().regex(/^[A-Z]{3}$/, "Elige una moneda."),
  status,
  is_featured: checkbox,
});

export async function updateCourse(
  productId: string,
  form: FormData,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const id = uuid.parse(productId);
    const input = courseSchema.parse(Object.fromEntries(form));

    // Primero lo que puede fallar; publicar es lo último.
    await setPrice(db, id, input.price, input.currency);
    unwrap(
      await db
        .from("courses")
        .update({
          short_description: input.short_description,
          learning_outcomes: input.learning_outcomes,
          level: input.level,
          instructor_id: input.instructor_id,
          trailer_youtube_id: input.trailer,
        })
        .eq("product_id", id)
        .select("id")
        .single(),
    );
    unwrap(
      await db
        .from("products")
        .update({
          title: input.title,
          description: input.description,
          cover_url: input.cover_url,
          status: input.status,
          is_featured: input.is_featured,
        })
        .eq("id", id)
        .select("id")
        .single(),
    );
    return { message: "Curso guardado." };
  });
}

/**
 * Los pedidos apuntan al precio que se pagó, así que un precio no se modifica:
 * se desactiva y se crea otro. Todo en una sola sentencia (upsert) para que el
 * curso nunca se quede a medias, con el antiguo primero porque solo puede haber
 * un precio activo por moneda.
 */
async function setPrice(
  db: Db,
  productId: string,
  amountCents: number | null,
  currency: string,
) {
  const active = unwrap(
    await db
      .from("prices")
      .select("id, product_id, amount_cents, currency")
      .eq("product_id", productId)
      .eq("is_active", true),
  );
  if (
    amountCents === null
      ? active.length === 0
      : active.length === 1 &&
        active[0].amount_cents === amountCents &&
        active[0].currency === currency
  )
    return;

  const rows = active.map((price) => ({ ...price, is_active: false }));
  if (amountCents !== null)
    rows.push({
      id: crypto.randomUUID(),
      product_id: productId,
      amount_cents: amountCents,
      currency,
      is_active: true,
    });
  const { error } = await db.from("prices").upsert(rows);
  if (error) throw new Error(`Precio: ${error.message}`);
}

// ---------------------------------------------------------------- módulos ---

const moduleSchema = z.object({
  title: required("el título del módulo"),
  description: optional(),
});

export async function createModule(
  courseId: string,
  form: FormData,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const id = uuid.parse(courseId);
    const input = moduleSchema.parse(Object.fromEntries(form));
    const modules = unwrap(
      await db.from("modules").select("position").eq("course_id", id),
    );
    unwrap(
      await db
        .from("modules")
        .insert({ ...input, course_id: id, position: nextPosition(modules) })
        .select("id")
        .single(),
    );
    return { message: "Módulo creado." };
  });
}

export async function updateModule(
  moduleId: string,
  form: FormData,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    unwrap(
      await db
        .from("modules")
        .update(moduleSchema.parse(Object.fromEntries(form)))
        .eq("id", uuid.parse(moduleId))
        .select("id")
        .single(),
    );
    return { message: "Módulo guardado." };
  });
}

export async function deleteModule(moduleId: string): Promise<ActionResult> {
  return adminAction(async (db) => {
    const id = uuid.parse(moduleId);
    // Borrar un módulo borra sus clases y el avance de los alumnos en ellas.
    const lessons = unwrap(
      await db.from("lessons").select("id").eq("module_id", id).limit(1),
    );
    if (lessons.length > 0)
      throw new AdminError(
        "El módulo tiene clases. Bórralas o pásalas a otro módulo antes.",
      );
    unwrap(
      await db.from("modules").delete().eq("id", id).select("id").single(),
    );
    return { message: "Módulo borrado." };
  });
}

export async function moveModule(
  moduleId: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const id = uuid.parse(moduleId);
    const { course_id } = unwrap(
      await db.from("modules").select("course_id").eq("id", id).single(),
    );
    const rows = unwrap(
      await db
        .from("modules")
        .select("id, course_id, title, position")
        .eq("course_id", course_id)
        .order("position"),
    );
    const pair = neighbours(rows, id, direction);
    if (!pair) return;
    const { error } = await db.from("modules").upsert(swapPositions(pair));
    if (error) throw new Error(error.message);
  });
}

// ----------------------------------------------------------------- clases ---

const lessonSchema = z.object({
  title: required("el título de la clase"),
  module_id: uuid,
  description: optional(),
  content: text(100_000),
  duration_s: parsed(
    8,
    parseTimecode,
    "Escribe la duración como minutos:segundos, por ejemplo 6:57.",
  ).optional(), // No viene si la clase tiene vídeo: entonces no se toca.
  status,
  is_preview: checkbox,
});

export async function createLesson(
  productId: string,
  form: FormData,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const input = lessonSchema.parse(Object.fromEntries(form));
    const { course_id } = unwrap(
      await db
        .from("modules")
        .select("course_id")
        .eq("id", input.module_id)
        .single(),
    );
    const lessons = unwrap(
      await db
        .from("lessons")
        .select("position")
        .eq("module_id", input.module_id),
    );
    unwrap(
      await db
        .from("lessons")
        .insert({ ...input, course_id, position: nextPosition(lessons) })
        .select("id")
        .single(),
    );
    return {
      message: "Clase creada.",
      redirectTo: `/admin/contenido/${uuid.parse(productId)}`,
    };
  });
}

export async function updateLesson(
  lessonId: string,
  form: FormData,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const id = uuid.parse(lessonId);
    const input = lessonSchema.parse(Object.fromEntries(form));
    const current = unwrap(
      await db
        .from("lessons")
        .select("module_id, course_id")
        .eq("id", id)
        .single(),
    );

    let position: number | undefined;
    if (input.module_id !== current.module_id) {
      unwrap(
        await db
          .from("modules")
          .select("id")
          .eq("id", input.module_id)
          .eq("course_id", current.course_id)
          .single(),
      );
      position = nextPosition(
        unwrap(
          await db
            .from("lessons")
            .select("position")
            .eq("module_id", input.module_id),
        ),
      );
    }

    // El texto se guarda siempre: si la clase aún usaba su archivo, a partir de
    // ahora manda la base de datos (y se le puede cambiar el título sin perderlo).
    unwrap(
      await db
        .from("lessons")
        .update({ ...input, ...(position !== undefined && { position }) })
        .eq("id", id)
        .select("id")
        .single(),
    );
    return { message: "Clase guardada." };
  });
}

export async function deleteLesson(
  lessonId: string,
  redirectTo?: string,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const { mux_asset_id } = unwrap(
      await db
        .from("lessons")
        .delete()
        .eq("id", uuid.parse(lessonId))
        .select("mux_asset_id")
        .single(),
    );
    await deleteMuxAsset(mux_asset_id);
    return { message: "Clase borrada.", redirectTo };
  });
}

export async function moveLesson(
  lessonId: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const id = uuid.parse(lessonId);
    const { module_id } = unwrap(
      await db.from("lessons").select("module_id").eq("id", id).single(),
    );
    const rows = unwrap(
      await db
        .from("lessons")
        .select("id, module_id, course_id, title, position")
        .eq("module_id", module_id)
        .order("position"),
    );
    const pair = neighbours(rows, id, direction);
    if (!pair) return;
    const { error } = await db.from("lessons").upsert(swapPositions(pair));
    if (error) throw new Error(error.message);
  });
}

// ------------------------------------------------------------------ orden ---

function nextPosition(rows: { position: number }[]): number {
  return Math.max(-1, ...rows.map((r) => r.position)) + 1;
}

/** Las dos filas van en un solo upsert: la posición única se comprueba al final. */
function swapPositions<T extends { position: number }>([a, b]: [T, T]): T[] {
  return [
    { ...a, position: b.position },
    { ...b, position: a.position },
  ];
}
