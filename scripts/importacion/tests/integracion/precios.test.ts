import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { importar } from "../../src/main.ts";
import { cargarPrecios } from "../../src/precios.ts";
import { crearXlsx, filaProducto } from "../xlsx.ts";

const URL_API = process.env.SUPABASE_URL ?? "";
const opciones = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(URL_API, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", opciones);
const usuario = createClient(URL_API, process.env.SUPABASE_ANON_KEY ?? "", opciones);

const dir = mkdtempSync(join(tmpdir(), "precios-it-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const negocioId = randomUUID();
const correo = `precios-${negocioId.slice(0, 8)}@erp.test`;
const clave = randomUUID();
let usuarioId = "";
let archivo = "";

const consulta = (sql: string): string[] =>
  execFileSync("psql", [process.env.SUPABASE_DB_URL ?? "", "-At", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);

beforeAll(async () => {
  expect((await admin.from("negocios").insert({ id: negocioId, nombre: `Precios ${negocioId.slice(0, 8)}`, tipo: "tienda" })).error).toBeNull();
  expect(
    (await admin.from("ubicaciones").insert([
      { negocio_id: negocioId, nombre: "Tienda", tipo: "local" },
      { negocio_id: negocioId, nombre: "Depósito", tipo: "deposito" },
    ])).error,
  ).toBeNull();
  const u = await admin.auth.admin.createUser({ email: correo, password: clave, email_confirm: true });
  expect(u.error).toBeNull();
  usuarioId = u.data.user?.id ?? "";
  // service_role no tiene INSERT en usuario_negocio (solo lo escribe el alta, por SQL): igual aquí. Los dos ids son uuid propios.
  const bd = process.env.SUPABASE_DB_URL ?? "";
  expect(bd, "falta SUPABASE_DB_URL").not.toBe("");
  execFileSync("psql", [bd, "-v", "ON_ERROR_STOP=1", "-c", `insert into public.usuario_negocio (usuario_id, negocio_id, rol) values ('${usuarioId}', '${negocioId}', 'dueno')`]);

  archivo = join(dir, "precios.xlsx");
  await crearXlsx(archivo, [
    filaProducto({ codigo: "REF-1", nombre: "Ejemplo", stock: 9 }),
    filaProducto({ codigo: "REF-2", nombre: "Ejemplo", stock: 9 }),
    filaProducto({ codigo: "P1", nombre: "Uno", stock: 3, costo: 10, contado: { formula: "I4+I4*25/100", result: 12.5 } }),
    filaProducto({ codigo: "P2", nombre: "Dos", stock: 1, costo: 8, contado: 11 }),
    filaProducto({ codigo: "P3", nombre: "Tres", stock: 1 }),
  ]);
  await importar({ archivo, negocioId, cliente: admin, rutaReporte: join(dir, "imp.json") });
  const login = await usuario.auth.signInWithPassword({ email: correo, password: clave });
  expect(login.error).toBeNull();
});

describe("carga de precios con sesión de usuario", () => {
  it("aborta antes de escribir si el usuario no ve productos del negocio", async () => {
    const otro = randomUUID();
    await expect(
      cargarPrecios({ archivo, negocioId: otro, cliente: usuario, escribir: true, rutaReporte: join(dir, "vacio.json") }),
    ).rejects.toThrow(/no ve productos/);
  });

  it("la corrida seca no escribe", async () => {
    const r = await cargarPrecios({ archivo, negocioId, cliente: usuario, escribir: false, rutaReporte: join(dir, "seco.json") });
    expect(r.modo).toBe("seco");
    expect(r.conteos).toMatchObject({ emparejadas: 3, preciosACargar: 2, costosACargar: 2, preciosCargados: 0, contadoNoEs125: 1, sinCosto: 1, sinContado: 1, fallidas: 0 });
    expect(consulta(`select count(*) from public.producto_precios where negocio_id = '${negocioId}'`)).toEqual(["0"]);
  });

  it("carga contado BOB y costo, audita al usuario y la segunda corrida carga 0", async () => {
    const r = await cargarPrecios({ archivo, negocioId, cliente: usuario, escribir: true, rutaReporte: join(dir, "real.json") });
    expect(r.conteos).toMatchObject({ preciosCargados: 2, costosCargados: 2, fallidas: 0 });
    expect(r.stock.diferencias).toEqual([]);

    const q = (cuerpo: string) => consulta(`select ${cuerpo} and negocio_id = '${negocioId}'`);
    expect(
      consulta(`select p.codigo, pp.lista, pp.monto, pp.moneda from public.producto_precios pp join public.productos p on p.id = pp.producto_id where pp.negocio_id = '${negocioId}' order by 1`),
    ).toEqual(["P1|contado|12.50|BOB", "P2|contado|11.00|BOB"]);
    // P1 (stock 3): costo 10 en todas las ubicaciones y la cantidad intacta.
    expect(
      consulta(`select s.cantidad, s.costo_promedio from public.stock s join public.productos p on p.id = s.producto_id where p.negocio_id = '${negocioId}' and p.codigo = 'P1' order by 1 desc`),
    ).toEqual(["3.000|10.0000", "0.000|10.0000"]);
    expect(q(`usuario_id from public.auditoria where tabla = 'producto_precios'`)).toEqual([usuarioId, usuarioId]);
    expect(q(`distinct usuario_id from public.movimientos_inventario where tipo = 'ajuste_costo'`)).toEqual([usuarioId]);

    const otra = await cargarPrecios({ archivo, negocioId, cliente: usuario, escribir: true, rutaReporte: join(dir, "real2.json") });
    expect(otra.conteos).toMatchObject({ preciosACargar: 0, costosACargar: 0, preciosCargados: 0, costosCargados: 0, conPrecioPrevio: 2, conCostoPrevio: 2 });
  });
});
