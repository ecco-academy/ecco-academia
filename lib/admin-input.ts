/** Lectura de lo que se escribe en los formularios del panel. undefined = no válido. */

/** "97", "97,50" o "97.50" → céntimos. No admite separador de miles. */
export function parsePrice(text: string): number | undefined {
  const match = /^(\d{1,6})(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!match) return undefined;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

/** "6:57" o "1:02:05" → segundos. */
export function parseTimecode(text: string): number | undefined {
  const match = /^(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)$/.exec(text.trim());
  if (!match) return undefined;
  const [h, m, s] = [Number(match[1] ?? 0), Number(match[2]), Number(match[3])];
  if (match[1] !== undefined && m > 59) return undefined;
  return h * 3600 + m * 60 + s;
}

/** Id de un vídeo de YouTube a partir de su enlace o del propio id. */
export function parseYoutubeId(text: string): string | undefined {
  const value = text.trim();
  if (/^[\w-]{11}$/.test(value)) return value;
  return /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/.exec(
    value,
  )?.[1];
}

/** Intercambia un elemento con su vecino. null si ya está en ese extremo. */
export function neighbours<T extends { id: string }>(
  sorted: T[],
  id: string,
  direction: "up" | "down",
): [T, T] | null {
  const index = sorted.findIndex((item) => item.id === id);
  const other = sorted[index + (direction === "up" ? -1 : 1)];
  return index === -1 || !other ? null : [sorted[index], other];
}
