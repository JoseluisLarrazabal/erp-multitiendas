import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { importar } from "../../src/main.ts";
import { cargarPrecios } from "../../src/precios.ts";
import { cambiarUnidades, operacionId } from "../../src/unidades.ts";
import { crearXlsx, filaProducto } from "../xlsx.ts";

const URL_API = process.env.SUPABASE_URL ?? "";
const opciones = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL_API, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", opciones);
const usuario = createClient(URL_API, process.env.SUPABASE_ANON_KEY ?? "", opciones);

const dir = mkdtempSync(join(tmpdir(), "unidades-it-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const negocioId = randomUUID();
const correo = `unidades-${negocioId.slice(0, 8)}@erp.test`;
const clave = randomUUID();
let usuarioId = "";
const MOTIVO = "Cambio de docena a unidad (planilla 2026-12-10)";
const antes = join(dir, "antes.xlsx");
const despues = join(dir, "despues.xlsx");

const consulta = (sql: string): string[] =>
  execFileSync("psql", [process.env.SUPABASE_DB_URL ?? "", "-At", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
const producto = (codigo: string) =>
  consulta(
    `select p.nombre || '|' || coalesce((select monto::text from public.producto_precios where producto_id = p.id and lista = 'contado'), '-') ` +
      `|| '|' || coalesce((select sum(cantidad)::text from public.stock s where s.producto_id = p.id), '0') ` +
      `from public.productos p where p.negocio_id = '${negocioId}' and p.codigo = '${codigo}'`,
  )[0];
const ajustes = () =>
  consulta(`select count(*) from public.movimientos_inventario where negocio_id = '${negocioId}' and tipo = 'ajuste'`)[0];

beforeAll(async () => {
  expect((await admin.from("negocios").insert({ id: negocioId, nombre: `Unidades ${negocioId.slice(0, 8)}`, tipo: "tienda" })).error).toBeNull();
  expect(
    (await admin.from("ubicaciones").insert([
      { negocio_id: negocioId, nombre: "Tienda", tipo: "local" },
      { negocio_id: negocioId, nombre: "Depósito", tipo: "deposito" },
    ])).error,
  ).toBeNull();
  const u = await admin.auth.admin.createUser({ email: correo, password: clave, email_confirm: true });
  expect(u.error).toBeNull();
  usuarioId = u.data.user?.id ?? "";
  const bd = process.env.SUPABASE_DB_URL ?? "";
  expect(bd, "falta SUPABASE_DB_URL").not.toBe("");
  execFileSync("psql", [bd, "-v", "ON_ERROR_STOP=1", "-c", `insert into public.usuario_negocio (usuario_id, negocio_id, rol) values ('${usuarioId}', '${negocioId}', 'dueno')`]);

  await crearXlsx(antes, [
    filaProducto({ codigo: "D1", nombre: "Vaso docena", stock: 2, ubicacion: "Tienda", costo: 19.2, contado: 24 }),
    filaProducto({ codigo: "D2", nombre: "Taza docena", stock: 3, ubicacion: "Depósito", costo: 12, contado: 15 }),
    filaProducto({ codigo: "P3", nombre: "Plato", stock: 1, ubicacion: "Tienda", costo: 8, contado: 10 }),
  ]);
  await crearXlsx(despues, [
    filaProducto({ codigo: "D1", nombre: "Vaso unidad", stock: 24, ubicacion: "Tienda", costo: 1.6, contado: 2 }),
    filaProducto({ codigo: "D2", nombre: "Taza unidad", stock: 36, ubicacion: "Depósito", costo: 1, contado: 1.25 }),
    filaProducto({ codigo: "P3", nombre: "Plato", stock: 1, ubicacion: "Tienda", costo: 4, contado: 5 }),
  ]);
  await importar({ archivo: antes, negocioId, cliente: admin, rutaReporte: join(dir, "imp.json") });
  expect((await usuario.auth.signInWithPassword({ email: correo, password: clave })).error).toBeNull();
  await cargarPrecios({ archivo: antes, negocioId, cliente: usuario, escribir: true, rutaReporte: join(dir, "pre.json") });
});

describe("cambio de docena a unidad con sesión de usuario", () => {
  const base = { negocioId, codigos: ["D1", "D2", "P3"], rutaReporte: join(dir, "uni.json") };

  it("un código que no existe aborta sin escribir", async () => {
    await expect(cambiarUnidades({ ...base, archivo: despues, cliente: usuario, codigos: ["D1", "NOEXISTE"], escribir: true })).rejects.toThrow(/NOEXISTE/);
    expect(producto("D1")).toBe("Vaso docena|24.00|2.000");
  });

  it("el seco no escribe y reporta previo y nuevo", async () => {
    const r = await cambiarUnidades({ ...base, archivo: despues, cliente: usuario, escribir: false });
    expect(r.conteos).toMatchObject({ aplicar: 3, pasanDeDocena: 2, stockNoCoincide: 0, aplicados: 0 });
    expect(producto("D1")).toBe("Vaso docena|24.00|2.000");
  });

  it("aplica nombre, precio, costo y stock x12 por el kardex, a nombre del usuario", async () => {
    const r = await cambiarUnidades({ ...base, archivo: despues, cliente: usuario, escribir: true });
    expect(r.conteos).toMatchObject({ aplicados: 3 });
    expect(producto("D1")).toBe("Vaso unidad|2.00|24.000");
    expect(producto("D2")).toBe("Taza unidad|1.25|36.000");
    // P3 no es de docena: solo precio y costo, stock intacto.
    expect(producto("P3")).toBe("Plato|5.00|1.000");
    expect(
      consulta(`select usuario_id, cantidad, motivo from public.movimientos_inventario where negocio_id = '${negocioId}' and tipo = 'ajuste' order by cantidad`),
    ).toEqual([`${usuarioId}|22.000|${MOTIVO}`, `${usuarioId}|33.000|${MOTIVO}`]);
    expect(consulta(`select costo_promedio from public.stock s join public.productos p on p.id = s.producto_id where p.negocio_id = '${negocioId}' and p.codigo = 'D1' and s.cantidad > 0`)).toEqual(["1.6000"]);
  });

  it("la segunda corrida no cambia nada", async () => {
    const n = ajustes();
    const r = await cambiarUnidades({ ...base, archivo: despues, cliente: usuario, escribir: true });
    expect(r.conteos).toMatchObject({ aplicar: 0, saltar: 3, aplicados: 0 });
    expect(ajustes()).toBe(n);
    expect(producto("D1")).toBe("Vaso unidad|2.00|24.000");
  });
});

describe("importar con --filas y --codigo-desde", () => {
  const nuevas = join(dir, "nuevas.xlsx");
  const rutaReporte = join(dir, "rec.json");

  beforeAll(async () => {
    // Las filas 3 y 4 traen códigos que ya existen (D1, D2): se recodifican a 100 y 101.
    await crearXlsx(nuevas, [
      filaProducto({ codigo: "D1", nombre: "Ya cargado", stock: 1, ubicacion: "Tienda" }),
      filaProducto({ codigo: "D1", nombre: "Nuevo uno", stock: 5, ubicacion: "Depósito" }),
      filaProducto({ codigo: "D2", nombre: "Nuevo dos", stock: 7, ubicacion: "Depósito" }),
    ]);
  });

  it("carga solo el rango con los códigos nuevos y deja el mapa en el reporte", async () => {
    const r = await importar({ archivo: nuevas, negocioId, cliente: admin, rutaReporte, filas: { desde: 3, hasta: 4 }, codigoDesde: 100 });
    expect(r.recodificacion).toEqual([
      { fila: 3, original: "D1", nuevo: "100" },
      { fila: 4, original: "D2", nuevo: "101" },
    ]);
    expect(r.filas).toMatchObject({ datos: 2, aceptadas: 2, rechazadas: 0 });
    expect(producto("100")).toBe("Nuevo uno|-|5.000");
    expect(producto("101")).toBe("Nuevo dos|-|7.000");
    // La fila 2 (fuera del rango) no se tocó: D1 sigue siendo el de antes.
    expect(producto("D1")).toBe("Vaso unidad|2.00|24.000");
  });

  it("reintento propio (mismo nombre, con inicial): no suma stock ni falla", async () => {
    const suma = () => consulta(`select sum(cantidad) from public.stock where negocio_id = '${negocioId}'`);
    const antesStock = suma();
    const r = await importar({ archivo: nuevas, negocioId, cliente: admin, rutaReporte, filas: { desde: 3, hasta: 4 }, codigoDesde: 100 });
    expect(r.escritura).toMatchObject({ productosCreados: 0, stockInicialCreado: 0 });
    expect(suma()).toEqual(antesStock);
  });

  it("--filas sin --codigo-desde: códigos ajenos abortan antes de escribir, también con --solo-fotos", async () => {
    const suma = () => consulta(`select sum(cantidad) from public.stock where negocio_id = '${negocioId}'`);
    const antesStock = suma();
    // La fila 3 trae D1 ("Nuevo uno"), pero D1 es "Vaso unidad": ajeno.
    for (const soloFotos of [false, true])
      await expect(
        importar({ archivo: nuevas, negocioId, cliente: admin, rutaReporte, filas: { desde: 3, hasta: 4 }, soloFotos }),
      ).rejects.toThrow(/otro producto/);
    expect(suma()).toEqual(antesStock);
  });

  it("producto propio sin inicial y con stock en la planilla: aborta en vez de sumar", async () => {
    const sinInicial = join(dir, "sin-inicial.xlsx");
    await crearXlsx(sinInicial, [filaProducto({ codigo: "SI1", nombre: "Sin inicial", stock: 4, ubicacion: "Tienda" })]);
    expect((await admin.from("productos").insert({ negocio_id: negocioId, codigo: "SI1", nombre: "Sin inicial", tipo: "producto", unidad: "unidad" })).error).toBeNull();
    await expect(
      importar({ archivo: sinInicial, negocioId, cliente: admin, rutaReporte, filas: { desde: 2, hasta: 2 } }),
    ).rejects.toThrow(/no tienen stock inicial/);
    expect(consulta(`select count(*) from public.movimientos_inventario m join public.productos p on p.id = m.producto_id where p.negocio_id = '${negocioId}' and p.codigo = 'SI1'`)).toEqual(["0"]);
  });

  it("--solo-fotos sobre un producto propio con stock y sin inicial: no aborta ni escribe stock", async () => {
    const sinInicial = join(dir, "sin-inicial.xlsx");
    const r = await importar({ archivo: sinInicial, negocioId, cliente: admin, rutaReporte, filas: { desde: 2, hasta: 2 }, soloFotos: true });
    expect(r.escritura).toBeNull();
    expect(consulta(`select count(*) from public.movimientos_inventario m join public.productos p on p.id = m.producto_id where p.negocio_id = '${negocioId}' and p.codigo = 'SI1'`)).toEqual(["0"]);
  });

  it("precios con el mismo recorte empareja por los códigos nuevos", async () => {
    const r = await cargarPrecios({ archivo: nuevas, negocioId, cliente: usuario, escribir: false, rutaReporte, filas: { desde: 3, hasta: 4 }, codigoDesde: 100 });
    expect(r.recodificacion).toHaveLength(2);
    expect(r.conteos).toMatchObject({ filasPlanilla: 2, emparejadas: 2, sinProductoEnBase: 0 });
  });
});

describe("bloqueos y reintento tras fallo parcial", () => {
  const a2 = join(dir, "antes2.xlsx");
  const d2 = join(dir, "despues2.xlsx");
  const ids = () => Object.fromEntries(consulta(`select codigo || '=' || id from public.productos where negocio_id = '${negocioId}' and codigo in ('R1','R2','R3')`).map((l) => l.split("=")));

  beforeAll(async () => {
    await crearXlsx(a2, [
      filaProducto({ codigo: "R1", nombre: "Jarra docena", stock: 2, ubicacion: "Tienda", costo: 12, contado: 15 }),
      filaProducto({ codigo: "R2", nombre: "Tarro DOC. x12", stock: 1, ubicacion: "Tienda", costo: 6, contado: 8 }),
      filaProducto({ codigo: "R3", nombre: "Olla docena", stock: 1, ubicacion: "Tienda", costo: 6, contado: 8 }),
    ]);
    await crearXlsx(d2, [
      filaProducto({ codigo: "R1", nombre: "Jarra unidad", stock: 24, ubicacion: "Tienda", costo: 1, contado: 1.25 }),
      filaProducto({ codigo: "R2", nombre: "Tarro unidad", stock: 12, ubicacion: "Tienda", costo: 0.5, contado: 0.7 }),
      filaProducto({ codigo: "R3", nombre: "Olla unidad", stock: 12, ubicacion: "Tienda", costo: 0.5, contado: 0.7 }),
    ]);
    await importar({ archivo: a2, negocioId, cliente: admin, rutaReporte: join(dir, "imp2.json") });
    await cargarPrecios({ archivo: a2, negocioId, cliente: usuario, escribir: true, rutaReporte: join(dir, "pre2.json") });
    const { R3 } = ids();
    expect((await usuario.rpc("guardar_precios", { p_negocio_id: negocioId, p_items: [{ producto_id: R3, moneda: "BOB", precios: { mayorista: 7 } }] })).error).toBeNull();
  });

  it("retoma el producto con la operación x12 ya aplicada y bloquea los demás, sin abortar la lista", async () => {
    const { R1 } = ids();
    const [ubic] = consulta(`select id from public.ubicaciones where negocio_id = '${negocioId}' and nombre = 'Tienda'`);
    // Fallo parcial simulado: el ajuste x12 ya está en el kardex pero el nombre sigue en docena.
    expect((await usuario.rpc("ajustar_inventario", {
      p_operacion_id: operacionId(negocioId, R1!, ubic!), p_negocio_id: negocioId, p_producto_id: R1, p_ubicacion_id: ubic, p_tipo: "ajuste", p_cantidad: 22, p_motivo: MOTIVO,
    })).error).toBeNull();
    expect(producto("R1")).toBe("Jarra docena|15.00|24.000");

    const r = await cambiarUnidades({ negocioId, archivo: d2, cliente: usuario, codigos: ["R1", "R2", "R3"], escribir: true, rutaReporte: join(dir, "uni2.json") });
    expect(r.conteos).toMatchObject({ bloqueados: 2, aplicados: 1, fallidos: 0 });
    expect(r.items.map((i) => [i.codigo, i.estado, i.bloqueos])).toEqual([
      ["R1", "aplicado", []],
      ["R2", "bloqueado", ["nombre_cambia_sin_docena"]],
      ["R3", "bloqueado", ["otras_listas_de_precio"]],
    ]);
    expect(producto("R1")).toBe("Jarra unidad|1.25|24.000");
    expect(producto("R2")).toBe("Tarro DOC. x12|8.00|1.000");
    expect(producto("R3")).toBe("Olla docena|8.00|1.000");
    expect(consulta(`select count(*) from public.movimientos_inventario m join public.productos p on p.id = m.producto_id where p.negocio_id = '${negocioId}' and p.codigo = 'R1' and m.tipo = 'ajuste'`)).toEqual(["1"]);
  });

  it("--esperadas-docena que no coincide: no escribe nada y deja el error en el reporte", async () => {
    const nombres = () => consulta(`select string_agg(nombre, ',' order by codigo) from public.productos where negocio_id = '${negocioId}' and codigo in ('R1','R2','R3')`);
    const antes = nombres();
    const r = await cambiarUnidades({ negocioId, archivo: d2, cliente: usuario, codigos: ["R1", "R2", "R3"], escribir: true, esperadasDocena: 5, rutaReporte: join(dir, "uni3.json") });
    expect(r.error).toMatch(/se esperaban 5/);
    expect(r.conteos.aplicados).toBe(0);
    expect(nombres()).toEqual(antes);
  });

  it("los productos a medias se reportan", async () => {
    const r = await cambiarUnidades({ negocioId, archivo: d2, cliente: usuario, codigos: ["R1"], escribir: false, esperadasDocena: 0, rutaReporte: join(dir, "uni4.json") });
    expect(r.items[0]).toMatchObject({ aMedias: false, ubicacionesYaAjustadas: ["Tienda"] });
  });
});
