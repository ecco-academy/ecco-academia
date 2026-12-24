/** Formatea un importe en céntimos: 9700 + "USD" → "US$ 97,00" (según locale es). */
export function formatPrice(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("es", { style: "currency", currency }).format(
    amountCents / 100,
  );
}

/** Segundos a texto corto: 4500 → "1 h 15 min", 300 → "5 min". */
export function formatDuration(seconds: number): string {
  const totalMin = Math.round(seconds / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Segundos a reloj sin unidad: 417 → "06:57", 3725 → "1:02:05". */
export function formatTimecode(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`;
}

/** Duración de una clase como reloj: 417 → "06:57 min", 3725 → "1:02:05 h". */
export function formatClock(seconds: number): string {
  return `${formatTimecode(seconds)} ${Math.round(seconds) >= 3600 ? "h" : "min"}`;
}

/** Texto a nombre de archivo o URL: "Cómo pedir reseñas" → "como-pedir-resenas". */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Fecha corta: "2026-12-05T…" → "5 dic 2026". */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(
    new Date(iso),
  );
}

/** Mes de un informe, en UTC como lo agrupa la base de datos: "diciembre de 2026". */
export function formatMonth(iso: string): string {
  return new Intl.DateTimeFormat("es", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}
