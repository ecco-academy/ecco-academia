import { describe, expect, it } from "vitest";
import { authErrorMessage } from "./auth-errors";

describe("authErrorMessage", () => {
  it("traduce los errores conocidos", () => {
    expect(authErrorMessage("invalid_credentials")).toMatch(/contraseña/);
  });
  it("no enseña códigos ni textos en inglés de los desconocidos", () => {
    expect(authErrorMessage("algo_nuevo")).toMatch(/^No se ha podido/);
    expect(authErrorMessage(undefined)).toMatch(/^No se ha podido/);
  });
});
