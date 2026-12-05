/** Formatea un importe en céntimos: 9700 + "USD" → "US$ 97,00" (según locale es). */
export function formatPrice(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("es", { style: "currency", currency }).format(amountCents / 100);
}

/** Segundos a texto corto: 4500 → "1 h 15 min", 300 → "5 min". */
export function formatDuration(seconds: number): string {
  const totalMin = Math.round(seconds / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}
