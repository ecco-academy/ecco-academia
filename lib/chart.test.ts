import { describe, expect, it } from "vitest";
import { axisTicks, lastMonths } from "./chart";

describe("axisTicks", () => {
  it("usa pasos redondos y cubre el máximo", () => {
    expect(axisTicks(97)).toEqual([0, 50, 100]);
    expect(axisTicks(1000)).toEqual([0, 500, 1000]);
    expect(axisTicks(0.7).at(-1)).toBeGreaterThanOrEqual(0.7);
  });
  it("sin fracciones al contar personas", () => {
    expect(axisTicks(1, true)).toEqual([0, 1]);
    expect(axisTicks(3, true)).toEqual([0, 1, 2, 3]);
  });
  it("sin datos solo queda la base", () => {
    expect(axisTicks(0)).toEqual([0]);
  });
});

describe("lastMonths", () => {
  it("cruza el año y acaba en el mes actual", () => {
    expect(
      lastMonths(3, new Date("2027-01-31T23:00:00Z")).map((d) =>
        d.toISOString().slice(0, 7),
      ),
    ).toEqual(["2026-11", "2026-12", "2027-01"]);
  });
});
