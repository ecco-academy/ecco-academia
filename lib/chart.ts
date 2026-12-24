/** Marcas redondas para un eje que empieza en 0 y llega al menos hasta `max`. */
export function axisTicks(max: number, integers = false): number[] {
  if (!(max > 0)) return [0];
  const raw = max / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  let step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= raw)!;
  if (integers) step = Math.max(1, Math.ceil(step));
  const count = Math.ceil(max / step - 1e-9);
  // toPrecision quita la cola de decimales de sumar en binario.
  return Array.from({ length: count + 1 }, (_, i) =>
    Number((i * step).toPrecision(12)),
  );
}

/** Primer día (UTC) de los últimos `count` meses, del más antiguo al actual. */
export function lastMonths(count: number, now = new Date()): Date[] {
  return Array.from(
    { length: count },
    (_, i) =>
      new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - i), 1),
      ),
  );
}
