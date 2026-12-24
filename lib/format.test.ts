import { describe, expect, it } from "vitest";
import { formatClock, slugify } from "./format";

describe("formatClock", () => {
  it("minutos y segundos con ceros", () => {
    expect(formatClock(417)).toBe("06:57 min");
    expect(formatClock(5)).toBe("00:05 min");
  });
  it("horas cuando pasa de 60 minutos", () => {
    expect(formatClock(3725)).toBe("1:02:05 h");
  });
});

describe("slugify", () => {
  it("quita acentos y signos", () => {
    expect(slugify("Cómo pedir reseñas")).toBe("como-pedir-resenas");
    expect(slugify("  ¿Cobros, facturas e impuestos?  ")).toBe("cobros-facturas-e-impuestos");
  });
  it("no deja salir de la carpeta", () => {
    expect(slugify("../../.env")).toBe("env");
  });
});
