import { describe, expect, it } from "vitest";
import { applyManualCompletion, applyPlayback } from "./progress-rules";

const now = new Date("2026-12-05T12:00:00Z");

describe("applyPlayback", () => {
  it("guarda la posición y el máximo visto en la primera vista", () => {
    expect(applyPlayback(null, { positionS: 42.7, durationS: 600, now })).toEqual({
      positionS: 42,
      maxWatchedS: 42,
      completedAt: null,
    });
  });

  it("no baja el máximo visto si el alumno retrocede", () => {
    const prev = { positionS: 300, maxWatchedS: 300, completedAt: null };
    const next = applyPlayback(prev, { positionS: 100, durationS: 600, now });
    expect(next.positionS).toBe(100);
    expect(next.maxWatchedS).toBe(300);
  });

  it("completa al llegar al 90% de la duración", () => {
    expect(applyPlayback(null, { positionS: 539, durationS: 600, now }).completedAt).toBeNull();
    expect(applyPlayback(null, { positionS: 540, durationS: 600, now }).completedAt).toBe(now.toISOString());
  });

  it("no completa si aún no se conoce la duración", () => {
    expect(applyPlayback(null, { positionS: 5000, durationS: null, now }).completedAt).toBeNull();
  });

  it("nunca descompleta una lección ya completada", () => {
    const prev = { positionS: 0, maxWatchedS: 600, completedAt: "2026-12-01T00:00:00.000Z" };
    expect(applyPlayback(prev, { positionS: 10, durationS: 600, now }).completedAt).toBe(prev.completedAt);
  });

  it("al llegar al final, la próxima vez empieza desde 0", () => {
    expect(applyPlayback(null, { positionS: 598, durationS: 600, now }).positionS).toBe(0);
  });

  it("recorta posiciones fuera de rango", () => {
    expect(applyPlayback(null, { positionS: -5, durationS: 600, now }).positionS).toBe(0);
    expect(applyPlayback(null, { positionS: 9999, durationS: 600, now }).maxWatchedS).toBe(600);
  });
});

describe("applyManualCompletion", () => {
  it("marca y conserva la fecha original si ya estaba completada", () => {
    const prev = { positionS: 10, maxWatchedS: 20, completedAt: "2026-12-01T00:00:00.000Z" };
    expect(applyManualCompletion(prev, true, now).completedAt).toBe(prev.completedAt);
    expect(applyManualCompletion(null, true, now).completedAt).toBe(now.toISOString());
  });

  it("desmarca sin perder la posición", () => {
    const prev = { positionS: 10, maxWatchedS: 20, completedAt: "2026-12-01T00:00:00.000Z" };
    expect(applyManualCompletion(prev, false, now)).toEqual({ positionS: 10, maxWatchedS: 20, completedAt: null });
  });
});
