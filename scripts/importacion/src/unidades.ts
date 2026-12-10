// Cambio de "docena" a "unidad" de una lista explícita de productos, con la sesión de un usuario (no service_role): las
// mismas RPC que usa el panel (guardar_precios, fijar_costos, ajustar_inventario, guardar_producto), así que pasan los
// permisos y RLS y la auditoría queda a nombre de quien corre el script. Seco por defecto; el stock va por el kardex.
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { leerTodo, type Cliente } from "./escribir.ts";
import { leerPlanilla } from "./leer.ts";
import { esUrlLocal } from "./main.ts";
import { construirPlan } from "./plan.ts";
import { Entorno, LOTE_COSTOS, filasConPrecio, guardar, nombreNormalizado, redondear, type FilaPrecio } from "./precios.ts";
import { rutaDentroDeRepo } from "./reporte.ts";

const MOTIVO = "Cambio de docena a unidad (planilla 2026-12-10)";
const FACTOR = 12;

// Lógica pura -------------------------------------------------------------------------------------------------------

/** El nombre dice "docena" (también "docenas"), sin importar tildes ni mayúsculas. */
export const esDocena = (nombre: string): boolean => nombreNormalizado(nombre).includes("docena");

export type StockUbicacion = {
  ubicacionId: string;
  nombre: string;
  cantidad: number;
  /** Ya existe la operación ×12 de esta ubicación (id estable): un reintento no la repite ni la vuelve a multiplicar. */
  yaAjustada: boolean;
};
export type BaseUnidad = {
  /** Registro completo: `guardar_producto` reemplaza todos los campos, no solo el nombre. */
  producto: ProductoDb;
  /** Todas las listas cargadas (contado, crédito, mayorista, mínimo). */
  precios: { lista: string; monto: number; moneda: string }[];
  stock: StockUbicacion[];
  /** costo_promedio de cada fila de stock (null: sin costo). */
  costos: (number | null)[];
  /** Unidades con reserva activa (estaban pedidas en docenas; la reserva no se convierte sola). */
  reservado: number;
};

export type Bloqueo = "nombre_cambia_sin_docena" | "reservas_activas" | "sin_precio_o_costo" | "otras_listas_de_precio";

export type ItemUnidad = {
  fila: number;
  codigo: string;
  productoId: string;
  /** "saltar": ya está aplicado. "bloqueado": no se toca y se resuelve a mano (ver `bloqueos`). */
  accion: "aplicar" | "saltar" | "bloqueado";
  bloqueos: Bloqueo[];
  reservado: number;
  pasaDeDocena: boolean;
  previo: {
    nombre: string;
    precio: number | null;
    listas: string[];
    costos: (number | null)[];
    stock: Record<string, number>;
    stockMinimo: number | null;
  };
  nuevo: { nombre: string; precio: number | null; costo: number | null; stock: Record<string, number> | null; stockMinimo: number | null };
  /** Solo en pasaDeDocena: stock ×12 contra el de la planilla. Informativo: puede haber ventas posteriores. */
  stockContraPlanilla: { planilla: number; baseX12: number; diferencia: number } | null;
  /** Ubicaciones cuya operación ×12 ya está en el kardex. */
  ubicacionesYaAjustadas: string[];
  /** Alguna ubicación ya está ×12 pero el nombre sigue sin cambiar: quedó a medias, aunque esté bloqueado. (Un producto terminado que luego recibe un traslado no cuenta.) */
  aMedias: boolean;
  /** Lo que se ajustaría ahora; al escribir se recalcula con el stock leído justo antes. */
  ajustes: { ubicacionId: string; ubicacion: string; delta: number }[];
};

export function planificarUnidad(f: FilaPrecio, b: BaseUnidad): ItemUnidad {
  const pasaDeDocena = esDocena(b.producto.nombre) && !esDocena(f.nombre);
  const precio = f.contado === null ? null : redondear(f.contado, 2);
  const costo = f.costo === null ? null : redondear(f.costo, 4);
  const contado = b.precios.find((p) => p.lista === "contado") ?? null;
  const otras = b.precios.filter((p) => p.lista !== "contado");
  const mismoNombre = nombreNormalizado(b.producto.nombre) === nombreNormalizado(f.nombre);

  const bloqueos: Bloqueo[] = [];
  // Cambia el nombre pero la base no dice "docena" ("DOC.", "x12", ya editado a mano): no se adivina.
  if (!mismoNombre && !pasaDeDocena) bloqueos.push("nombre_cambia_sin_docena");
  if (pasaDeDocena && b.reservado > 0) bloqueos.push("reservas_activas");
  if (pasaDeDocena && (precio === null || costo === null)) bloqueos.push("sin_precio_o_costo");
  // Crédito, mayorista o mínimo también están en docenas y nadie dijo cuánto valen por unidad.
  if (pasaDeDocena && otras.length > 0) bloqueos.push("otras_listas_de_precio");

  const ajustes = pasaDeDocena
    ? b.stock
        .filter((s) => s.cantidad !== 0 && !s.yaAjustada)
        .map((s) => ({ ubicacionId: s.ubicacionId, ubicacion: s.nombre, delta: s.cantidad * (FACTOR - 1) }))
    : [];
  const aEscala = (s: StockUbicacion) => (s.yaAjustada ? s.cantidad : s.cantidad * FACTOR);
  const totalX12 = b.stock.reduce((a, s) => a + aEscala(s), 0);
  const stockMinimo = b.producto.stock_minimo;
  const aplicado =
    mismoNombre &&
    (precio === null || contado?.monto === precio) &&
    (costo === null || (b.costos.length > 0 && b.costos.every((c) => c === costo)));
  return {
    fila: f.fila,
    codigo: f.codigo,
    productoId: b.producto.id,
    accion: bloqueos.length > 0 ? "bloqueado" : aplicado ? "saltar" : "aplicar",
    bloqueos,
    reservado: b.reservado,
    pasaDeDocena,
    previo: {
      nombre: b.producto.nombre,
      precio: contado?.monto ?? null,
      listas: b.precios.map((p) => p.lista),
      costos: b.costos,
      stock: Object.fromEntries(b.stock.map((s) => [s.nombre, s.cantidad])),
      stockMinimo,
    },
    nuevo: {
      nombre: f.nombre,
      precio,
      costo,
      stock: pasaDeDocena ? Object.fromEntries(b.stock.map((s) => [s.nombre, aEscala(s)])) : null,
      stockMinimo: pasaDeDocena && stockMinimo !== null ? stockMinimo * FACTOR : stockMinimo,
    },
    ubicacionesYaAjustadas: b.stock.filter((s) => s.yaAjustada).map((s) => s.nombre),
    aMedias:
      b.stock.some((s) => s.yaAjustada) && !mismoNombre,
    stockContraPlanilla: pasaDeDocena ? { planilla: f.stock, baseX12: totalX12, diferencia: totalX12 - f.stock } : null,
    ajustes,
  };
}

/** Id estable por producto y ubicación: repetir el ajuste (reintento) no lo duplica, y con otra cantidad la RPC lo rechaza. */
export function operacionId(negocioId: string, productoId: string, ubicacionId: string): string {
  const h = createHash("sha1").update(`${negocioId}|${productoId}|${ubicacionId}|docena-a-unidad-2026-12-10`).digest("hex");
  const variante = ((parseInt(h.slice(16, 18), 16) & 0x3f) | 0x80).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variante}${h.slice(18, 20)}-${h.slice(20, 32)}`;
}

// Red ---------------------------------------------------------------------------------------------------------------

const ProductoDb = z.object({
  id: z.guid(),
  codigo: z.string(),
  codigo_barras: z.string().nullable(),
  nombre: z.string(),
  marca: z.string().nullable(),
  modelo: z.string().nullable(),
  categoria_id: z.guid().nullable(),
  tipo: z.string(),
  unidad: z.string(),
  controla_serie: z.boolean(),
  garantia_meses: z.number().nullable(),
  stock_minimo: z.number().nullable(),
  peso_paquete_kg: z.number().nullable(),
});
type ProductoDb = z.infer<typeof ProductoDb>;
const COLUMNAS = Object.keys(ProductoDb.shape).join(", ");
const Precio = z.object({ producto_id: z.guid(), lista: z.string(), monto: z.number(), moneda: z.string() });
const Stock = z.object({ producto_id: z.guid(), ubicacion_id: z.guid(), cantidad: z.number() });
const Reservado = z.object({ producto_id: z.guid(), cantidad: z.number() });
const Ubic = z.object({ id: z.guid(), nombre: z.string() });
const Costo = z.object({ producto_id: z.guid(), ubicacion_id: z.guid(), costo_promedio: z.number().nullable() });
const Movimiento = z.object({ ref_id: z.guid() });

const LOTE_IDS = 200;

/** ¿Cuáles de estas operaciones ×12 ya están en el kardex? Lo que el usuario ve por RLS (columna ref_id). */
async function operacionesExistentes(cliente: Cliente, negocioId: string, ids: string[]): Promise<Set<string>> {
  const r = new Set<string>();
  for (let i = 0; i < ids.length; i += LOTE_IDS) {
    const lote = ids.slice(i, i + LOTE_IDS);
    const filas = await leerTodo(
      (d, h) => cliente.from("movimientos_inventario").select("ref_id").eq("negocio_id", negocioId).in("ref_id", lote).order("id").range(d, h),
      Movimiento,
    );
    for (const f of filas) r.add(f.ref_id);
  }
  return r;
}

export async function leerBase(cliente: Cliente, negocioId: string, codigos: string[]): Promise<Map<string, BaseUnidad>> {
  const productos = await leerTodo(
    (d, h) => cliente.from("productos").select(COLUMNAS).eq("negocio_id", negocioId).in("codigo", codigos).order("id").range(d, h),
    ProductoDb,
  );
  const ids = productos.map((p) => p.id);
  if (ids.length === 0) return new Map();
  const precios = await leerTodo(
    (d, h) => cliente.from("producto_precios").select("producto_id, lista, monto, moneda").eq("negocio_id", negocioId).in("producto_id", ids).order("producto_id").order("lista").range(d, h),
    Precio,
  );
  const stock = await leerTodo(
    (d, h) => cliente.from("stock").select("producto_id, ubicacion_id, cantidad").eq("negocio_id", negocioId).in("producto_id", ids).order("producto_id").order("ubicacion_id").range(d, h),
    Stock,
  );
  const reservas = await leerTodo(
    (d, h) => cliente.from("stock_reservado").select("producto_id, cantidad").eq("negocio_id", negocioId).in("producto_id", ids).order("producto_id").order("ubicacion_id").range(d, h),
    Reservado,
  );
  const ubicaciones = new Map(
    (await leerTodo((d, h) => cliente.from("ubicaciones").select("id, nombre").eq("negocio_id", negocioId).order("id").range(d, h), Ubic)).map((u) => [u.id, u.nombre]),
  );
  // costos_stock devuelve una fila por producto y ubicación y PostgREST corta en 1000: por lotes de ids, como precios.ts.
  const costos: z.infer<typeof Costo>[] = [];
  for (let i = 0; i < ids.length; i += LOTE_COSTOS) {
    const { data, error } = await cliente.rpc("costos_stock", { p_negocio_id: negocioId, p_producto_ids: ids.slice(i, i + LOTE_COSTOS) });
    if (error) throw new Error(error.message);
    costos.push(...z.array(Costo).parse(data));
  }
  const ops = await operacionesExistentes(
    cliente,
    negocioId,
    stock.map((s) => operacionId(negocioId, s.producto_id, s.ubicacion_id)),
  );
  return new Map(
    productos.map((p) => [
      p.codigo,
      {
        producto: p,
        precios: precios.filter((x) => x.producto_id === p.id),
        stock: stock
          .filter((s) => s.producto_id === p.id)
          .map((s) => ({
            ubicacionId: s.ubicacion_id,
            nombre: ubicaciones.get(s.ubicacion_id) ?? s.ubicacion_id,
            cantidad: s.cantidad,
            yaAjustada: ops.has(operacionId(negocioId, p.id, s.ubicacion_id)),
          })),
        reservado: reservas.filter((r) => r.producto_id === p.id).reduce((a, r) => a + r.cantidad, 0),
        costos: costos.filter((c) => c.producto_id === p.id).map((c) => c.costo_promedio),
      },
    ]),
  );
}

type Estado = "pendiente" | "aplicado" | "saltado" | "bloqueado" | "fallido";
export type Opciones = {
  archivo: string;
  negocioId: string;
  /** Sesión de un usuario con permisos sobre el negocio. */
  cliente: Cliente;
  codigos: string[];
  escribir: boolean;
  rutaReporte: string;
  /** Si los productos que pasan de docena no son exactamente estos, no se escribe nada (tampoco en seco). */
  esperadasDocena?: number;
};

const falla = (e: { message: string } | null, paso: string) => {
  if (e) throw new Error(`${paso}: ${e.message}`);
};

export const ADVERTENCIA =
  "Correr con las cajas cerradas y sin ventas offline pendientes de sincronizar: el stock se lee justo antes de cada ajuste, pero una venta entre la lectura y el ajuste quedaría multiplicada. Si el reporte trae fallidos o aMedias mayores que 0, no abrir cajas ni trasladar stock hasta reintentar.";

export async function cambiarUnidades({ archivo, negocioId, cliente, codigos, escribir, rutaReporte, esperadasDocena }: Opciones) {
  if (codigos.length === 0) throw new Error("Sin códigos no se hace nada: pasa --codigos T-001,T-002,…");
  // Esqueleto primero (0600): si la ruta no es escribible, falla ahora y no tras escribir en la base.
  guardar(rutaReporte, { modo: escribir ? "real" : "seco", negocioId, completo: false });
  const { filas: crudas } = await leerPlanilla(archivo);
  const { filas } = filasConPrecio(crudas, construirPlan(crudas));
  const porCodigo = new Map(filas.map((f) => [f.codigo, f]));
  const base = await leerBase(cliente, negocioId, codigos);
  const sinPlanilla = codigos.filter((c) => !porCodigo.has(c));
  const sinBase = codigos.filter((c) => !base.has(c));
  if (sinPlanilla.length > 0 || sinBase.length > 0)
    throw new Error(`Aborta sin escribir. Sin fila aceptada en la planilla: [${sinPlanilla}]; sin producto en la base: [${sinBase}]`);
  const items = codigos.map((c) => planificarUnidad(porCodigo.get(c)!, base.get(c)!));
  const estados = new Map<string, Estado>(items.map((i) => [i.codigo, "pendiente"]));
  const errores = new Map<string, string>();
  const aplicadosStock = new Map<string, { ubicacion: string; antes: number; delta: number }[]>();

  const armar = (error: string | null) => ({
    modo: escribir ? "real" : "seco",
    negocioId,
    generado: new Date().toISOString(),
    completo: error === null && errores.size === 0,
    error,
    motivo: MOTIVO,
    advertencia: ADVERTENCIA,
    conteos: {
      codigos: codigos.length,
      aplicar: items.filter((i) => i.accion === "aplicar").length,
      bloqueados: items.filter((i) => i.accion === "bloqueado").length,
      saltar: items.filter((i) => i.accion === "saltar").length,
      pasanDeDocena: items.filter((i) => i.pasaDeDocena).length,
      esperadasDocena: esperadasDocena ?? null,
      aMedias: items.filter((i) => i.aMedias).length,
      stockNoCoincide: items.filter((i) => i.stockContraPlanilla && i.stockContraPlanilla.diferencia !== 0).length,
      aplicados: [...estados.values()].filter((e) => e === "aplicado").length,
      fallidos: errores.size,
    },
    items: items.map((i) => ({
      ...i,
      estado: estados.get(i.codigo),
      error: errores.get(i.codigo) ?? null,
      stockAjustado: aplicadosStock.get(i.codigo) ?? [],
    })),
  });

  let error: string | null = null;
  const pasan = items.filter((i) => i.pasaDeDocena).length;
  if (esperadasDocena !== undefined && pasan !== esperadasDocena) {
    error = `Pasan de docena ${pasan} productos y se esperaban ${esperadasDocena}: no se escribió nada`;
    guardar(rutaReporte, armar(error));
    return armar(error);
  }
  try {
    for (const i of items) {
      if (i.accion === "saltar") {
        estados.set(i.codigo, "saltado");
        continue;
      }
      if (i.accion === "bloqueado") {
        estados.set(i.codigo, "bloqueado");
        continue;
      }
      if (!escribir) continue;
      estados.set(i.codigo, "fallido");
      try {
        await aplicar(cliente, negocioId, i, base.get(i.codigo)!, aplicadosStock);
        estados.set(i.codigo, "aplicado");
      } catch (e) {
        const mensaje = e instanceof Error ? e.message : "desconocido";
        // Sin permiso o sin sesión no tiene sentido seguir con el resto de la lista.
        errores.set(i.codigo, mensaje);
        if (mensaje.includes("ERP_SIN_PERMISO")) throw e;
      }
    }
  } catch (e) {
    error = e instanceof Error ? e.message : "desconocido";
    throw e;
  } finally {
    guardar(rutaReporte, armar(error));
  }
  return armar(null);
}

/**
 * Orden por producto: precio, costo, stock, nombre. El nombre va al final: es lo que marca el producto como hecho.
 * Si un paso intermedio falla, el reintento lo retoma: el stock de una ubicación cuya operación ×12 ya existe no se
 * toca (la operación tiene id estable), y el nombre, que seguía diciendo "docena", se cambia entonces.
 */
async function aplicar(
  cliente: Cliente,
  negocioId: string,
  i: ItemUnidad,
  b: BaseUnidad,
  registro: Map<string, { ubicacion: string; antes: number; delta: number }[]>,
): Promise<void> {
  if (i.nuevo.precio !== null)
    falla((await cliente.rpc("guardar_precios", {
      p_negocio_id: negocioId,
      // Siempre BOB, como precios.ts.
      p_items: [{ producto_id: i.productoId, moneda: "BOB", precios: { contado: i.nuevo.precio } }],
    })).error, `${i.codigo} precio`);
  if (i.nuevo.costo !== null)
    falla((await cliente.rpc("fijar_costos", {
      p_negocio_id: negocioId,
      p_items: [{ producto_id: i.productoId, costo: i.nuevo.costo }],
      p_motivo: MOTIVO,
    })).error, `${i.codigo} costo`);

  if (i.pasaDeDocena) {
    // Lectura fresca justo antes de cada ajuste, no la del inicio de la corrida (una venta en medio cambiaría el stock).
    for (const s of b.stock) {
      const op = operacionId(negocioId, i.productoId, s.ubicacionId);
      if ((await operacionesExistentes(cliente, negocioId, [op])).has(op)) continue;
      const { data, error } = await cliente.from("stock").select("cantidad").eq("negocio_id", negocioId).eq("producto_id", i.productoId).eq("ubicacion_id", s.ubicacionId);
      falla(error, `${i.codigo} stock`);
      const antes = z.array(z.object({ cantidad: z.number() })).parse(data)[0]?.cantidad ?? 0;
      if (antes === 0) continue;
      const delta = antes * (FACTOR - 1);
      falla((await cliente.rpc("ajustar_inventario", {
        p_operacion_id: op,
        p_negocio_id: negocioId,
        p_producto_id: i.productoId,
        p_ubicacion_id: s.ubicacionId,
        p_tipo: "ajuste",
        p_cantidad: delta,
        p_motivo: MOTIVO,
      })).error, `${i.codigo} stock`);
      registro.set(i.codigo, [...(registro.get(i.codigo) ?? []), { ubicacion: s.nombre, antes, delta }]);
    }
  }
  if (nombreNormalizado(i.previo.nombre) !== nombreNormalizado(i.nuevo.nombre))
    falla((await cliente.rpc("guardar_producto", {
      p_negocio_id: negocioId,
      // Sin foto_path la RPC conserva la foto.
      p_datos: { ...b.producto, nombre: i.nuevo.nombre, stock_minimo: i.nuevo.stockMinimo },
    })).error, `${i.codigo} nombre`);
}

// CLI ---------------------------------------------------------------------------------------------------------------

export function parsearCodigos(texto: string | undefined): string[] {
  const codigos = (texto ?? "").split(",").map((c) => c.trim());
  if (codigos.some((c) => c === "") || new Set(codigos).size !== codigos.length)
    throw new Error("--codigos: lista separada por comas, sin vacíos ni repetidos");
  return codigos;
}

async function cli(): Promise<number> {
  const { values } = parseArgs({
    options: {
      archivo: { type: "string" },
      negocio: { type: "string" },
      reporte: { type: "string" },
      codigos: { type: "string" },
      escribir: { type: "boolean", default: false },
      produccion: { type: "boolean", default: false },
      help: { type: "boolean", default: false },
      "esperadas-docena": { type: "string" },
    },
    strict: true,
  });
  if (values.help) {
    console.log(`Uso: node src/unidades.ts --archivo <xlsx> --negocio <uuid> --reporte <ruta.json> --codigos T-001,T-002,… [--esperadas-docena <n>] [--escribir] [--produccion]\n\nSeco por defecto. ${ADVERTENCIA}\nBloquea (no toca) el producto con reservas activas, sin precio o costo en la planilla, con otras listas de precio, o cuyo nombre cambia sin decir "docena" en la base.`);
    return 0;
  }
  const negocio = z.guid().safeParse(values.negocio);
  if (!values.archivo || !negocio.success || !values.reporte || !values.codigos) {
    console.error("Uso: node src/unidades.ts --archivo <xlsx> --negocio <uuid> --reporte <ruta.json> --codigos T-001,T-002,… [--esperadas-docena <n>] [--escribir] [--produccion]");
    return 1;
  }
  let esperadasDocena: number | undefined;
  if (values["esperadas-docena"] !== undefined) {
    if (!/^\d+$/.test(values["esperadas-docena"])) {
      console.error("--esperadas-docena debe ser un entero >= 0");
      return 1;
    }
    esperadasDocena = Number(values["esperadas-docena"]);
  }
  let codigos: string[];
  try {
    codigos = parsearCodigos(values.codigos);
  } catch (e) {
    console.error(e instanceof Error ? e.message : "--codigos inválido");
    return 1;
  }
  if (rutaDentroDeRepo(values.reporte)) {
    console.error("--reporte queda dentro de un repo git. Indica una ruta fuera del repo");
    return 1;
  }
  const entorno = Entorno.safeParse(process.env);
  if (!entorno.success) {
    console.error("Faltan SUPABASE_URL, SUPABASE_ANON_KEY, ERP_CORREO o ERP_CLAVE en el entorno, o no son válidas");
    return 1;
  }
  if (values.escribir && !esUrlLocal(entorno.data.SUPABASE_URL) && !values.produccion) {
    console.error("La URL no es local. Para escribir en un proyecto remoto hace falta --produccion");
    return 1;
  }
  const cliente = createClient(entorno.data.SUPABASE_URL, entorno.data.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: true },
  });
  const { error } = await cliente.auth.signInWithPassword({ email: entorno.data.ERP_CORREO, password: entorno.data.ERP_CLAVE });
  if (error) throw new Error(`No se pudo iniciar sesión: ${error.message}`);

  const r = await cambiarUnidades({ archivo: values.archivo, negocioId: negocio.data, cliente, codigos, escribir: values.escribir, rutaReporte: values.reporte, esperadasDocena });
  console.log(`Modo: ${r.modo}`);
  for (const [k, v] of Object.entries(r.conteos)) console.log(`${k}: ${v}`);
  console.log("Reporte escrito en el archivo indicado");
  // 2: quedaron productos bloqueados o fallidos sin aplicar.
  if (r.error) console.error(r.error);
  return r.error === null && r.conteos.bloqueados === 0 && r.conteos.fallidos === 0 ? 0 : 2;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  cli().then(
    (codigo) => process.exit(codigo),
    (error: unknown) => {
      console.error(`Error: ${error instanceof Error ? error.message : "desconocido"}`);
      process.exit(1);
    },
  );
}
