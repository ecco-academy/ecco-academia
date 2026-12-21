import { describe, expect, it } from "vitest";
import { formatClock } from "./format";

describe("formatClock", () => {
  it("minutos y segundos con ceros", () => {
    expect(formatClock(417)).toBe("06:57 min");
    expect(formatClock(5)).toBe("00:05 min");
  });
  it("horas cuando pasa de 60 minutos", () => {
    expect(formatClock(3725)).toBe("1:02:05 h");
  });
});
