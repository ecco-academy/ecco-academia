"use server";

import { z } from "zod";
import {
  AdminError,
  adminAction,
  imageUrl,
  optional,
  required,
  unwrap,
  uuid,
} from "@/lib/server/admin-action";
import type { ActionResult } from "@/types/admin";

const schema = z.object({
  name: required("el nombre", 120),
  bio: optional(200),
  description: optional(),
  avatar_url: imageUrl,
});

/** Crea o, con id, modifica. */
export async function saveInstructor(
  instructorId: string | null,
  form: FormData,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const input = schema.parse(Object.fromEntries(form));
    if (instructorId === null) {
      unwrap(await db.from("instructors").insert(input).select("id").single());
      return {
        message: "Instructor creado.",
        redirectTo: "/admin/instructores",
      };
    }
    unwrap(
      await db
        .from("instructors")
        .update(input)
        .eq("id", uuid.parse(instructorId))
        .select("id")
        .single(),
    );
    return { message: "Instructor guardado." };
  });
}

export async function deleteInstructor(
  instructorId: string,
): Promise<ActionResult> {
  return adminAction(async (db) => {
    const id = uuid.parse(instructorId);
    const courses = unwrap(
      await db.from("courses").select("id").eq("instructor_id", id).limit(1),
    );
    if (courses.length > 0)
      throw new AdminError(
        "Tiene un curso asignado. Cambia antes el instructor de ese curso.",
      );
    unwrap(
      await db.from("instructors").delete().eq("id", id).select("id").single(),
    );
    return {
      message: "Instructor borrado.",
      redirectTo: "/admin/instructores",
    };
  });
}
