import { describe, expect, it } from "vitest";
import { FOTO_TTL_S, fotoVigente, RENOVAR_FOTO_MS, rutasPorFirmar } from "./fotos-pos";

describe("rutasPorFirmar", () => {
  const firmadas = new Map([
    ["a.jpg", { url: "u", en: 1000 }],
    ["b.jpg", { url: "u", en: 0 }],
  ]);
  it("pide las que faltan, sin repetir ni vacías", () => {
    expect(rutasPorFirmar(["c.jpg", undefined, "c.jpg", "d.jpg"], new Map(), 0)).toEqual([
      "c.jpg",
      "d.jpg",
    ]);
  });
  it("no vuelve a pedir las vigentes y renueva las viejas", () => {
    const ahora = RENOVAR_FOTO_MS;
    expect(rutasPorFirmar(["a.jpg", "b.jpg"], firmadas, ahora)).toEqual(["b.jpg"]);
  });
});

describe("fotoVigente", () => {
  it("descarta la URL vencida", () => {
    const f = { url: "u", en: 0 };
    expect(fotoVigente(f, FOTO_TTL_S * 1000 - 1)).toBe(true);
    expect(fotoVigente(f, FOTO_TTL_S * 1000)).toBe(false);
  });
});
