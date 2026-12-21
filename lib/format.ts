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

/** Duración de una clase como reloj: 417 → "06:57 min", 3725 → "1:02:05 h". */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0
    ? `${h}:${pad(m)}:${pad(s % 60)} h`
    : `${pad(m)}:${pad(s % 60)} min`;
}
