import { describe, expect, it } from "vitest";
import {
  camposCaracteristicas,
  caracteristicasDe,
  caracteristicasSchema,
  conOpcionesVigentes,
  formatearCaracteristica,
  opcionesDeFiltro,
} from "./caracteristicas";

describe("formatearCaracteristica", () => {
  it("unidad pegada a las pulgadas, coma decimal y singular", () => {
    expect(formatearCaracteristica("pulgadas", 32)).toBe('32"');
    expect(formatearCaracteristica("litros", 1.5)).toBe("1,5 L");
    expect(formatearCaracteristica("hornillas", 4)).toBe("4 hornillas");
    expect(formatearCaracteristica("hornillas", 1)).toBe("1 hornilla");
    expect(formatearCaracteristica("kg", 1)).toBe("1 kg");
  });
});

describe("opcionesDeFiltro", () => {
  it("ordena numéricamente y deja fuera las claves con un solo valor", () => {
    const filas = [
      { clave: "kg", valor: 8 },
      { clave: "pulgadas", valor: 100 },
      { clave: "pulgadas", valor: 32 },
      { clave: "pulgadas", valor: 43 },
    ];
    expect(opcionesDeFiltro(filas)).toEqual([{ clave: "pulgadas", valores: [32, 43, 100] }]);
    expect(opcionesDeFiltro([])).toEqual([]);
  });
});

describe("filtros de la URL", () => {
  it("acepta números y descarta lo demás", () => {
    expect(camposCaracteristicas.pulgadas.parse("32")).toBe(32);
    expect(camposCaracteristicas.litros.parse("2.5")).toBe(2.5);
    for (const malo of ["", "a", "1;drop", "1e3", "-4", "2,5", "1234567", ["32", "43"], undefined])
      expect(camposCaracteristicas.pulgadas.parse(malo), String(malo)).toBeUndefined();
  });
  it("lo que no se puede elegir en la categoría no filtra", () => {
    const opciones = [{ clave: "pulgadas" as const, valores: [32, 43] }];
    expect(conOpcionesVigentes({ q: "tv", pulgadas: 32, kg: 8 }, opciones)).toEqual({
      q: "tv",
      pulgadas: 32,
    });
    expect(conOpcionesVigentes({ pulgadas: 55 }, opciones)).toEqual({});
    expect(conOpcionesVigentes({ pulgadas: 32 }, [])).toEqual({});
  });
  it("caracteristicasDe y el schema se quedan solo con las claves conocidas", () => {
    expect(caracteristicasDe({ pulgadas: 32, ...{ q: "x" } })).toEqual({ pulgadas: 32 });
    expect(caracteristicasSchema.parse({ kg: 8, otra: 1 })).toEqual({ kg: 8 });
  });
});
