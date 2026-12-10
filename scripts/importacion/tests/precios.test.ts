import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { leerProductos } from "../src/leer.ts";
import { construirPlan } from "../src/plan.ts";
import {
  cargarPrecios,
  filasConPrecio,
  nombreNormalizado,
  parsearMonto,
  redondear,
  planificarPrecios,
  type EstadoNegocio,
  type FilaPrecio,
} from "../src/precios.ts";
import { crearFalso } from "./falso.ts";
import { crearXlsx, filaProducto } from "./xlsx.ts";

const dir = mkdtempSync(join(tmpdir(), "importacion-precios-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const fila = (n: number, extra: Partial<FilaPrecio> = {}): FilaPrecio => ({
  fila: n,
  codigo: `C${n}`,
  nombre: `Producto ${n}`,
  ubicacion: "Tienda",
  stock: 2,
  costo: 10,
  contado: 12.5,
  ...extra,
});

const estado = (extra: Partial<EstadoNegocio> = {}): EstadoNegocio => ({
  productos: [4, 5, 6, 7, 8].map((n) => ({ id: `id${n}`, codigo: `C${n}`, nombre: `Producto ${n}` })),
  conPrecio: new Set(),
  conCosto: new Set(),
  stock: new Map(),
  categorias: [],
  ...extra,
});
const vacio = construirPlan([]);

describe("parsearMonto y nombre", () => {
  it("acepta coma, rechaza vacío, cero y texto", () => {
    expect(parsearMonto("12,5")).toBe(12.5);
    expect(parsearMonto("0")).toBeNull();
    expect(parsearMonto("")).toBeNull();
    expect(parsearMonto("Bs 5")).toBeNull();
  });
  it("un texto con separador de miles es ambiguo; una celda numérica no", () => {
    expect(parsearMonto("1.250")).toBeNull();
    expect(parsearMonto("1,250")).toBeNull();
    expect(parsearMonto("1.250", true)).toBe(1.25);
    expect(parsearMonto("1250")).toBe(1250);
    expect(parsearMonto("1.25")).toBe(1.25);
  });
  it("redondea los empates de medio centavo que el double parte mal", () => {
    expect(redondear(12.524999999999999, 2)).toBe(12.53);
    expect(redondear(5.0249999999999995, 2)).toBe(5.03);
    expect(redondear(2.525, 2)).toBe(2.53);
  });
  it("normaliza mayúsculas, tildes y espacios", () => {
    expect(nombreNormalizado("  Cámara   WEB ")).toBe("camara web");
  });
});

describe("planificarPrecios", () => {
  it("empareja por código y carga precio y costo de lo que no tiene", () => {
    const p = planificarPrecios([fila(4)], estado(), vacio);
    expect(p.precios).toEqual([{ fila: 4, codigo: "C4", productoId: "id4", monto: 12.5 }]);
    expect(p.costos).toEqual([{ fila: 4, codigo: "C4", productoId: "id4", monto: 10 }]);
    expect(p.emparejadas).toBe(1);
  });
  it("nombre distinto: no se escribe; con tildes y mayúsculas distintas sí coincide", () => {
    const e = estado({ productos: [{ id: "id4", codigo: "C4", nombre: "PRODUCTO 4" }, { id: "id5", codigo: "C5", nombre: "Otro" }] });
    const p = planificarPrecios([fila(4), fila(5)], e, vacio);
    expect(p.nombreDistinto).toEqual([{ fila: 5, codigo: "C5", nombrePlanilla: "Producto 5", nombreBase: "Otro" }]);
    expect(p.precios.map((i) => i.codigo)).toEqual(["C4"]);
  });
  it("sin producto en base, y códigos de la base ausentes en la planilla", () => {
    const p = planificarPrecios([fila(4), fila(99)], estado(), vacio);
    expect(p.sinProductoEnBase).toEqual([{ fila: 99, codigo: "C99", nombre: "Producto 99" }]);
    expect(p.codigosEnBaseNoEnPlanilla).toEqual(["C5", "C6", "C7", "C8"]);
  });
  it("con precio o costo previo no se toca", () => {
    const e = estado({ conPrecio: new Set(["id4"]), conCosto: new Set(["id4"]) });
    const p = planificarPrecios([fila(4)], e, vacio);
    expect(p.precios).toEqual([]);
    expect(p.costos).toEqual([]);
    expect(p.conPrecioPrevio).toHaveLength(1);
    expect(p.conCostoPrevio).toHaveLength(1);
  });
  it("sin costo, sin contado y contado distinto de costo x 1,25", () => {
    const p = planificarPrecios(
      [fila(4, { costo: null }), fila(5, { contado: null }), fila(6, { costo: 10, contado: 13 }), fila(7, { costo: 10, contado: 12.5 })],
      estado(),
      vacio,
    );
    expect(p.sinCosto.map((f) => f.codigo)).toEqual(["C4"]);
    expect(p.sinContado.map((f) => f.codigo)).toEqual(["C5"]);
    expect(p.contadoNoEs125).toEqual([{ fila: 6, codigo: "C6", costo: 10, contado: 13 }]);
  });
  it("stock: reporta diferencias por total y por ubicación, sin escribir", () => {
    const e = estado({ stock: new Map<string, Record<string, number>>([["id4", { Tienda: 2 }], ["id5", { Depósito: 2 }], ["id6", { Tienda: 5 }]]) });
    const p = planificarPrecios([fila(4), fila(5), fila(6)], e, vacio);
    expect(p.stock.diferencias.map((d) => d.codigo)).toEqual(["C5", "C6"]);
    expect(p.stock).toMatchObject({ totalPlanilla: 6, totalBase: 9 });
  });
});

describe("planilla sin columnas de precio", () => {
  it("cargarPrecios falla claro, deja el esqueleto del reporte y no toca la base", async () => {
    const ExcelJS = (await import("exceljs")).default;
    const libro = new ExcelJS.Workbook();
    const hoja = libro.addWorksheet("Productos");
    hoja.addRow(["Código interno", "Código de barras", "Descripción", "Marca", "Modelo", "Categoría", "Stock actual", "Ubicacion"]);
    const ruta = join(dir, "sinprecios.xlsx");
    await libro.xlsx.writeFile(ruta);
    const reporte = join(dir, "sinprecios.json");
    await expect(cargarPrecios({ archivo: ruta, negocioId: "n", cliente: null as never, escribir: false, rutaReporte: reporte })).rejects.toThrow(/Precio contado/);
    expect(JSON.parse(readFileSync(reporte, "utf8")).completo).toBe(false);
  });
});

describe("leer precios de la planilla", () => {
  it("lee costo y contado (fórmula: resultado cacheado); sin columnas, vacío", async () => {
    const ruta = join(dir, "p.xlsx");
    await crearXlsx(ruta, [
      filaProducto({ codigo: "1", nombre: "Uno", stock: 1, costo: 10, contado: { formula: "I2+I2*25/100", result: 12.5 } }),
      filaProducto({ codigo: "2", nombre: "Dos", stock: 1, costo: "abc" }),
    ]);
    const crudas = await leerProductos(ruta);
    expect(crudas[0]?.precios?.contado).toEqual({ texto: "12.5", esNumero: true });
    const { filas, ilegibles } = filasConPrecio(crudas, construirPlan(crudas));
    expect(filas.map((f) => [f.costo, f.contado])).toEqual([[10, 12.5], [null, null]]);
    expect(ilegibles).toEqual([{ fila: 3, codigo: "2", campo: "costo", texto: "abc" }]);
  });
});

describe("cargarPrecios en seco con recorte y filas nuevas", () => {
  const G = (n: number) => `00000000-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`;
  const tablas = (nombre: string) => ({
    productos: [{ id: G(1), codigo: "T-900", nombre, marca: null, modelo: null }],
    producto_precios: [],
    ubicaciones: [],
    stock: [],
    categorias: [],
  });
  const planilla = async (nombre: string) => {
    const ruta = join(dir, `${nombre}.xlsx`);
    await crearXlsx(ruta, [
      filaProducto({ codigo: "T-001", nombre: "Uno", stock: 1, costo: 1, contado: 2 }),
      filaProducto({ codigo: "T-002", nombre: "Dos", stock: 1, costo: 1, contado: 2 }),
    ]);
    return ruta;
  };
  const opciones = { negocioId: "n", escribir: false, filas: { desde: 2, hasta: 3 }, codigoDesde: 800 };

  it("todas sin producto en la base (lo esperado): no lanza y lo cuenta como sinProductoEnBase", async () => {
    const { cliente } = crearFalso(tablas("Otro"), () => undefined);
    const r = await cargarPrecios({ ...opciones, archivo: await planilla("a"), cliente, rutaReporte: join(dir, "a.json") });
    expect(r.conteos).toMatchObject({ filasPlanilla: 2, emparejadas: 0, sinProductoEnBase: 2, nombreDistinto: 0 });
    expect(r.recodificacion.map((m) => m.nuevo)).toEqual(["800", "801"]);
  });

  it("códigos ocupados por otro nombre: se distingue como nombreDistinto (malo)", async () => {
    const f = crearFalso({ ...tablas("Otro"), productos: [
      { id: G(1), codigo: "800", nombre: "Ajeno", marca: null, modelo: null },
      { id: G(2), codigo: "801", nombre: "Ajeno 2", marca: null, modelo: null },
    ] }, () => undefined);
    const r = await cargarPrecios({ ...opciones, archivo: await planilla("b"), cliente: f.cliente, rutaReporte: join(dir, "b.json") });
    expect(r.conteos).toMatchObject({ emparejadas: 0, sinProductoEnBase: 0, nombreDistinto: 2 });
  });

  it("escribiendo, 0 emparejadas sigue siendo error; sin productos visibles también", async () => {
    const { cliente } = crearFalso(tablas("Otro"), () => undefined);
    await expect(cargarPrecios({ ...opciones, escribir: true, archivo: await planilla("c"), cliente, rutaReporte: join(dir, "c.json") })).rejects.toThrow(/no ve productos/);
    const vacio = crearFalso({ ...tablas("x"), productos: [] }, () => undefined);
    await expect(cargarPrecios({ ...opciones, archivo: await planilla("d"), cliente: vacio.cliente, rutaReporte: join(dir, "d.json") })).rejects.toThrow(/no ve productos/);
  });
});
