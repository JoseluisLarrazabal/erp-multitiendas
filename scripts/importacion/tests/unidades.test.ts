import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { crearFalso } from "./falso.ts";
import { crearXlsx, filaProducto } from "./xlsx.ts";
import type { FilaPrecio } from "../src/precios.ts";
import { cambiarUnidades, esDocena, operacionId, parsearCodigos, planificarUnidad, type BaseUnidad } from "../src/unidades.ts";

const fila = (extra: Partial<FilaPrecio> = {}): FilaPrecio => ({
  fila: 10,
  codigo: "T-001",
  nombre: "Vaso plástico unidad",
  ubicacion: "Tienda",
  stock: 36,
  costo: 1.6,
  contado: 2,
  ...extra,
});
const base = (extra: Partial<BaseUnidad> = {}, nombre = "Vaso plástico docena"): BaseUnidad => ({
  producto: {
    id: "p1", codigo: "T-001", codigo_barras: null, nombre, marca: null, modelo: null, categoria_id: null, tipo: "producto",
    unidad: "unidad", controla_serie: false, garantia_meses: null, stock_minimo: null, peso_paquete_kg: null,
  },
  precios: [{ lista: "contado", monto: 20, moneda: "BOB" }],
  stock: [
    { ubicacionId: "u1", nombre: "Tienda", cantidad: 2, yaAjustada: false },
    { ubicacionId: "u2", nombre: "Depósito", cantidad: 1, yaAjustada: false },
  ],
  costos: [19.2, 19.2],
  reservado: 0,
  ...extra,
});

describe("esDocena", () => {
  it("sin tildes ni mayúsculas, también plural", () => {
    expect(esDocena("Vaso DOCENA")).toBe(true);
    expect(esDocena("Vasos x docenas")).toBe(true);
    expect(esDocena("Vaso unidad")).toBe(false);
  });
});

describe("planificarUnidad", () => {
  it("docena a unidad: stock x12 por ubicación como ajuste de +11x, con valores previos y nuevos", () => {
    const i = planificarUnidad(fila(), base());
    expect(i.accion).toBe("aplicar");
    expect(i.pasaDeDocena).toBe(true);
    expect(i.ajustes).toEqual([
      { ubicacionId: "u1", ubicacion: "Tienda", delta: 22 },
      { ubicacionId: "u2", ubicacion: "Depósito", delta: 11 },
    ]);
    expect(i.nuevo).toEqual({ nombre: "Vaso plástico unidad", precio: 2, costo: 1.6, stock: { Tienda: 24, Depósito: 12 }, stockMinimo: null });
    expect(i.previo).toMatchObject({ nombre: "Vaso plástico docena", precio: 20, stock: { Tienda: 2, Depósito: 1 } });
    expect(i.stockContraPlanilla).toEqual({ planilla: 36, baseX12: 36, diferencia: 0 });
  });
  it("reporta la diferencia con la planilla sin bloquear", () => {
    const i = planificarUnidad(fila({ stock: 40 }), base());
    expect(i.accion).toBe("aplicar");
    expect(i.stockContraPlanilla?.diferencia).toBe(-4);
  });
  it("docena con reservas activas se bloquea; sin docena (T-004) no", () => {
    const i = planificarUnidad(fila(), base({ reservado: 3 }));
    expect(i.accion).toBe("bloqueado");
    expect(i.reservado).toBe(3);
    expect(planificarUnidad(fila({ nombre: "Otro", contado: 77 }), base({ reservado: 3 }, "Otro")).accion).toBe("aplicar");
  });
  it("ubicación sin stock no genera ajuste", () => {
    const i = planificarUnidad(fila(), base({ stock: [{ ubicacionId: "u1", nombre: "Tienda", cantidad: 0, yaAjustada: false }] }));
    expect(i.ajustes).toEqual([]);
  });
  it("cambio de precio sin docena (T-004): no toca el stock", () => {
    const i = planificarUnidad(fila({ nombre: "Otro", contado: 77, costo: 61 }), base({}, "Otro"));
    expect(i.pasaDeDocena).toBe(false);
    expect(i.accion).toBe("aplicar");
    expect(i.ajustes).toEqual([]);
    expect(i.nuevo.stock).toBeNull();
  });
  it("idempotente: con nombre, precio y costo ya aplicados se salta", () => {
    const aplicada = base({ precios: [{ lista: "contado", monto: 2, moneda: "BOB" }], costos: [1.6, 1.6] }, "Vaso plástico unidad");
    const i = planificarUnidad(fila(), aplicada);
    expect(i.accion).toBe("saltar");
    expect(i.ajustes).toEqual([]);
  });
  it("mismo nombre pero precio distinto no se salta", () => {
    expect(planificarUnidad(fila({ nombre: "X" }), base({}, "X")).accion).toBe("aplicar");
  });
  it("sin precio ni costo en la planilla no los escribe", () => {
    const i = planificarUnidad(fila({ contado: null, costo: null }), base());
    expect(i.nuevo).toMatchObject({ precio: null, costo: null });
  });
});

describe("bloqueos y reintento", () => {
  it("el nombre cambia pero la base no dice docena (DOC., x12): se bloquea", () => {
    const i = planificarUnidad(fila(), base({}, "Vaso DOC. x12"));
    expect(i.accion).toBe("bloqueado");
    expect(i.bloqueos).toEqual(["nombre_cambia_sin_docena"]);
    expect(i.ajustes).toEqual([]);
  });
  it("docena con crédito, mayorista o mínimo cargados: se bloquea sin dividirlos", () => {
    const i = planificarUnidad(fila(), base({ precios: [{ lista: "contado", monto: 20, moneda: "BOB" }, { lista: "mayorista", monto: 18, moneda: "BOB" }] }));
    expect(i.bloqueos).toEqual(["otras_listas_de_precio"]);
  });
  it("docena sin precio o sin costo en la planilla: se bloquea", () => {
    expect(planificarUnidad(fila({ contado: null }), base()).bloqueos).toEqual(["sin_precio_o_costo"]);
    expect(planificarUnidad(fila({ costo: null }), base()).accion).toBe("bloqueado");
  });
  it("stock mínimo x12 solo al pasar de docena, y se informa previo y nuevo", () => {
    const b = base();
    b.producto.stock_minimo = 2;
    const i = planificarUnidad(fila(), b);
    expect(i.previo.stockMinimo).toBe(2);
    expect(i.nuevo.stockMinimo).toBe(24);
    b.producto.stock_minimo = null;
    expect(planificarUnidad(fila(), b).nuevo.stockMinimo).toBeNull();
  });
  it("reintento: la ubicación con la operación ya aplicada no se ajusta ni se multiplica de nuevo", () => {
    const b = base({
      stock: [
        { ubicacionId: "u1", nombre: "Tienda", cantidad: 24, yaAjustada: true },
        { ubicacionId: "u2", nombre: "Depósito", cantidad: 1, yaAjustada: false },
      ],
    });
    const i = planificarUnidad(fila({ stock: 36 }), b);
    expect(i.accion).toBe("aplicar");
    expect(i.ajustes).toEqual([{ ubicacionId: "u2", ubicacion: "Depósito", delta: 11 }]);
    expect(i.nuevo.stock).toEqual({ Tienda: 24, Depósito: 12 });
    expect(i.stockContraPlanilla).toEqual({ planilla: 36, baseX12: 36, diferencia: 0 });
  });
});

describe("a medias y costo sin filas", () => {
  const ub = (ubicacionId: string, nombre: string, cantidad: number, yaAjustada: boolean) => ({ ubicacionId, nombre, cantidad, yaAjustada });
  it("una ubicación ya x12 y otra pendiente: a medias, con la lista de las ajustadas", () => {
    const i = planificarUnidad(fila({ stock: 36 }), base({ stock: [ub("u1", "Tienda", 24, true), ub("u2", "Depósito", 1, false)] }));
    expect(i.aMedias).toBe(true);
    expect(i.ubicacionesYaAjustadas).toEqual(["Tienda"]);
  });
  it("todas x12 pero el nombre sigue en docena: a medias; con reservas también lo dice aunque esté bloqueado", () => {
    const i = planificarUnidad(fila(), base({ reservado: 2, stock: [ub("u1", "Tienda", 24, true)] }));
    expect(i.accion).toBe("bloqueado");
    expect(i.aMedias).toBe(true);
  });
  it("producto terminado (nombre ya en unidad) que luego recibió un traslado: no está a medias", () => {
    const b = base({ stock: [ub("u1", "Tienda", 24, true), ub("u2", "Depósito", 5, false)] }, "Vaso plástico unidad");
    expect(planificarUnidad(fila(), b).aMedias).toBe(false);
  });
  it("sin nada ajustado no está a medias", () => {
    const i = planificarUnidad(fila(), base());
    expect(i.aMedias).toBe(false);
    expect(i.ubicacionesYaAjustadas).toEqual([]);
  });
  it("sin filas de stock el costo no se da por aplicado", () => {
    const i = planificarUnidad(fila({ nombre: "X" }), base({ stock: [], costos: [], precios: [{ lista: "contado", monto: 2, moneda: "BOB" }] }, "X"));
    expect(i.accion).toBe("aplicar");
  });
});

describe("operacionId y --codigos", () => {
  it("estable por producto y ubicación, con forma de uuid", () => {
    const a = operacionId("n", "p", "u1");
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(operacionId("n", "p", "u1")).toBe(a);
    expect(operacionId("n", "p", "u2")).not.toBe(a);
  });
  it("lista de códigos: sin vacíos ni repetidos", () => {
    expect(parsearCodigos("T-001, T-002")).toEqual(["T-001", "T-002"]);
    expect(() => parsearCodigos(undefined)).toThrow();
    expect(() => parsearCodigos("1,,2")).toThrow();
    expect(() => parsearCodigos("1,1")).toThrow();
  });
});

// Corrida completa con cliente falso ----------------------------------------------------------------------------------

describe("cambiarUnidades con cliente falso", () => {
  const dir = mkdtempSync(join(tmpdir(), "unidades-falso-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const NEG = "00000000-0000-4000-8000-000000000001";
  const UB = "00000000-0000-4000-8000-0000000000aa";
  const ids = ["00000000-0000-4000-8000-000000000011", "00000000-0000-4000-8000-000000000012", "00000000-0000-4000-8000-000000000013"];
  const codigos = ["T-001", "T-002", "T-003"];
  let archivo = "";
  const tablas = () => ({
    productos: ids.map((id, n) => ({
      id, codigo: codigos[n], codigo_barras: null, nombre: `Cosa ${n + 1} docena`, marca: null, modelo: null, categoria_id: null,
      tipo: "producto", unidad: "unidad", controla_serie: false, garantia_meses: null, stock_minimo: null, peso_paquete_kg: null,
    })),
    producto_precios: ids.map((id) => ({ producto_id: id, lista: "contado", monto: 20, moneda: "BOB" })),
    stock: ids.map((id) => ({ producto_id: id, ubicacion_id: UB, cantidad: 2 })),
    stock_reservado: [],
    ubicaciones: [{ id: UB, nombre: "Tienda" }],
    movimientos_inventario: [],
  });
  beforeAll(async () => {
    archivo = join(dir, "p.xlsx");
    await crearXlsx(archivo, codigos.map((c, n) => filaProducto({ codigo: c, nombre: `Cosa ${n + 1} unidad`, stock: 24, ubicacion: "Tienda", costo: 1.6, contado: 2 })));
  });
  const correr = (rpc: Parameters<typeof crearFalso>[1]) => {
    const f = crearFalso(tablas(), rpc);
    return { f, corrida: cambiarUnidades({ archivo, negocioId: NEG, cliente: f.cliente, codigos, escribir: true, rutaReporte: join(dir, "r.json") }) };
  };

  it("un producto falla: se reporta en fallidos y la lista sigue", async () => {
    const { f, corrida } = correr((n, a) =>
      n === "guardar_precios" && JSON.stringify(a).includes(ids[0]!) ? { data: null, error: { message: "ERP_DATOS_INVALIDOS" } } : undefined,
    );
    const r = await corrida;
    expect(r.conteos).toMatchObject({ fallidos: 1, aplicados: 2 });
    expect(r.items.map((i) => i.estado)).toEqual(["fallido", "aplicado", "aplicado"]);
    expect(r.items[0]?.error).toMatch(/ERP_DATOS_INVALIDOS/);
    expect(f.llamadas.filter((l) => l.nombre === "guardar_producto")).toHaveLength(2);
  });

  it("ERP_SIN_PERMISO corta: el producto en curso es fallido y los demás quedan pendientes", async () => {
    const { f, corrida } = correr((n) => (n === "guardar_precios" ? { data: null, error: { message: "ERP_SIN_PERMISO" } } : undefined));
    await expect(corrida).rejects.toThrow(/ERP_SIN_PERMISO/);
    const informe = JSON.parse(readFileSync(join(dir, "r.json"), "utf8"));
    expect(informe.items.map((i: { estado: string }) => i.estado)).toEqual(["fallido", "pendiente", "pendiente"]);
    expect(informe.conteos.fallidos).toBe(1);
    expect(f.llamadas.filter((l) => l.nombre === "guardar_precios")).toHaveLength(1);
  });
});
