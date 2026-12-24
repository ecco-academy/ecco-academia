import { describe, expect, it } from "vitest";
import {
  neighbours,
  parsePrice,
  parseTimecode,
  parseYoutubeId,
} from "./admin-input";

describe("parsePrice", () => {
  it("acepta coma o punto decimal", () => {
    expect(parsePrice("97")).toBe(9700);
    expect(parsePrice("97,5")).toBe(9750);
    expect(parsePrice(" 19.99 ")).toBe(1999);
  });
  it("rechaza lo ambiguo en vez de adivinar", () => {
    for (const bad of ["", "1.000", "1.000,50", "-5", "97 €", "9,999"])
      expect(parsePrice(bad)).toBeUndefined();
  });
});

describe("parseTimecode", () => {
  it("minutos u horas", () => {
    expect(parseTimecode("6:57")).toBe(417);
    expect(parseTimecode("1:02:05")).toBe(3725);
    expect(parseTimecode("75:00")).toBe(4500);
  });
  it("rechaza lo no válido", () => {
    for (const bad of ["", "7", "6:7", "6:99", "1:75:00"])
      expect(parseTimecode(bad)).toBeUndefined();
  });
});

describe("parseYoutubeId", () => {
  it("de cualquier enlace", () => {
    for (const ok of [
      "_qrISJjWiH0",
      "https://www.youtube.com/watch?v=_qrISJjWiH0&t=3s",
      "https://youtube.com/watch?list=x&v=_qrISJjWiH0",
      "https://youtu.be/_qrISJjWiH0?si=abc",
      "https://www.youtube.com/shorts/_qrISJjWiH0",
    ])
      expect(parseYoutubeId(ok)).toBe("_qrISJjWiH0");
  });
  it("rechaza otras webs", () => {
    expect(parseYoutubeId("https://vimeo.com/123456789")).toBeUndefined();
    expect(
      parseYoutubeId("https://malo.com/?u=youtu.be/_qrISJjWiH0"),
    ).toBeUndefined();
  });
});

describe("neighbours", () => {
  const items = [{ id: "a" }, { id: "b" }];
  it("devuelve la pareja o null en los extremos", () => {
    expect(neighbours(items, "b", "up")).toEqual([{ id: "b" }, { id: "a" }]);
    expect(neighbours(items, "a", "up")).toBeNull();
    expect(neighbours(items, "b", "down")).toBeNull();
    expect(neighbours(items, "z", "down")).toBeNull();
  });
});
