import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { slugify } from "@/lib/format";

/**
 * Contenido escrito de una clase, en Markdown. Vive en
 * content/clases/<slug del curso>/<título de la clase en minúsculas-y-guiones>.md
 * (ver content/clases/README.md). null si la clase aún no tiene archivo.
 *
 * Es contenido de pago: llamar solo después de comprobar que el alumno puede
 * ver la clase.
 */
export async function getLessonNotes(
  courseSlug: string,
  lessonTitle: string,
): Promise<string | null> {
  const file = path.join(
    process.cwd(),
    "content/clases",
    slugify(courseSlug),
    `${slugify(lessonTitle)}.md`,
  );
  try {
    return (await readFile(file, "utf8")).trim() || null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    console.warn(`Clase sin contenido escrito: falta ${file}`);
    return null;
  }
}
