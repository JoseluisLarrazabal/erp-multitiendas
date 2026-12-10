import { describe, expect, it } from "vitest";
import { evaluarGuarda } from "../src/escribir.ts";
import { acotarFilas, parsearRecorte, type Celda, type FilaCruda } from "../src/leer.ts";

const celda = (texto: string): Celda => ({ texto, esNumero: false });
const cruda = (fila: number, codigo: string): FilaCruda => ({
  fila,
  celdas: { codigo: celda(codigo), barras: celda(""), nombre: celda(`P${fila}`), marca: celda(""), modelo: celda(""), categoria: celda(""), stock: celda("1"), ubicacion: celda("") },
  valores: 3,
  marcaEjemplo: false,
});
const filas = [2, 3, 4, 5, 6].map((n) => cruda(n, String(n - 1)));

describe("parsearRecorte", () => {
  it("rango válido y código inicial", () => {
    expect(parsearRecorte("50-80", "700")).toEqual({ filas: { desde: 50, hasta: 80 }, codigoDesde: 700 });
    expect(parsearRecorte()).toEqual({});
  });
  it("rechaza rango mal formado, invertido o que incluye el encabezado", () => {
    for (const r of ["50", "80-50", "1-5", "a-b", "50-"]) expect(() => parsearRecorte(r)).toThrow(/--filas/);
  });
  it("--codigo-desde: solo convierte; acotarFilas valida (exige --filas y un entero positivo)", () => {
    expect(() => acotarFilas(filas, parsearRecorte(undefined, "700"))).toThrow(/exige --filas/);
    for (const c of ["0", "-1", "1.5", "x"]) expect(() => acotarFilas(filas, parsearRecorte("2-3", c))).toThrow(/--codigo-desde/);
  });
});

describe("acotarFilas", () => {
  it("sin opciones deja todo", () => {
    expect(acotarFilas(filas, {}).filas).toHaveLength(5);
  });
  it("el rango es inclusivo y descarta el resto", () => {
    expect(acotarFilas(filas, { filas: { desde: 3, hasta: 5 } }).filas.map((f) => f.fila)).toEqual([3, 4, 5]);
  });
  it("recodifica en orden de fila y arma el mapa; el código repetido ya no choca", () => {
    const { filas: r, mapa } = acotarFilas([cruda(5, "1"), cruda(3, "1"), cruda(4, "2")], { filas: { desde: 3, hasta: 5 }, codigoDesde: 700 });
    expect(r.map((f) => [f.fila, f.celdas.codigo.texto])).toEqual([[3, "700"], [4, "701"], [5, "702"]]);
    expect(mapa).toEqual([
      { fila: 3, original: "1", nuevo: "700" },
      { fila: 4, original: "2", nuevo: "701" },
      { fila: 5, original: "1", nuevo: "702" },
    ]);
  });
  it("una fila sin código no gasta número ni se recodifica", () => {
    const { filas: r, mapa } = acotarFilas([cruda(2, "7"), cruda(3, ""), cruda(4, "8")], { filas: { desde: 2, hasta: 4 }, codigoDesde: 10 });
    expect(r.map((f) => f.celdas.codigo.texto)).toEqual(["10", "", "11"]);
    expect(mapa).toHaveLength(2);
  });
  it("no muta las filas originales", () => {
    const orig = [cruda(2, "7")];
    acotarFilas(orig, { filas: { desde: 2, hasta: 2 }, codigoDesde: 10 });
    expect(orig[0]?.celdas.codigo.texto).toBe("7");
  });
  it("sin rango, --codigo-desde falla", () => {
    expect(() => acotarFilas(filas, { codigoDesde: 1 })).toThrow(/exige --filas/);
  });
});

describe("guarda de --filas (evaluarGuarda)", () => {
  const aceptadas = [
    { codigo: "1", nombre: "Taza azul", stock: 3 },
    { codigo: "2", nombre: "Plato", stock: 0 },
    { codigo: "700", nombre: "Vaso", stock: 5 },
  ];
  const e = (id: string, nombre: string) => ({ id, nombre });
  it("código existente con otro nombre: es ajeno", () => {
    const g = evaluarGuarda(aceptadas, new Map([["1", e("a", "Cuchara")]]), new Set());
    expect(g.ajenos).toEqual(["1"]);
  });
  it("mismo nombre (con otra grafía) y con inicial: reintento propio, sigue", () => {
    const g = evaluarGuarda(aceptadas, new Map([["700", e("b", " VASO ")]]), new Set(["b"]));
    expect(g).toEqual({ ajenos: [], sinInicial: [] });
  });
  it("mismo nombre, stock en planilla y sin inicial: aborta en vez de sumar", () => {
    const g = evaluarGuarda(aceptadas, new Map([["700", e("b", "Vaso")]]), new Set());
    expect(g.sinInicial).toEqual(["700"]);
  });
  it("mismo nombre sin inicial pero stock 0 en la planilla: no suma nada, sigue", () => {
    expect(evaluarGuarda(aceptadas, new Map([["2", e("c", "Plato")]]), new Set()).sinInicial).toEqual([]);
  });
  it("con --solo-fotos no se exige inicial: un propio con stock no aborta, un ajeno sí", () => {
    const ex = new Map([["700", e("b", "Vaso")], ["1", e("a", "Cuchara")]]);
    expect(evaluarGuarda(aceptadas, ex, new Set(), true)).toEqual({ ajenos: ["1"], sinInicial: [] });
  });
  it("sin códigos existentes: todo libre", () => {
    expect(evaluarGuarda(aceptadas, new Map(), new Set())).toEqual({ ajenos: [], sinInicial: [] });
  });
});
