// Carga inicial de precio contado y costo desde la planilla, con la sesión de un usuario (no service_role): pasan los
// permisos y RLS de las RPC y la auditoría queda a nombre de quien corre el script. Nunca escribe stock.
import { writeFileSync, chmodSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { leerTodo, type Cliente } from "./escribir.ts";
import { acotarFilas, leerPlanilla, parsearRecorte, type CampoPrecio, type FilaCruda, type Rango } from "./leer.ts";
import { esUrlLocal } from "./main.ts";
import { construirPlan, type Plan } from "./plan.ts";
import { rutaDentroDeRepo } from "./reporte.ts";
import { claveCategoria, nombreNormalizado } from "./reglas.ts";

const LOTE = 200;
export const LOTE_COSTOS = 100;
const MOTIVO = "Carga inicial desde planilla";

// Lógica pura -------------------------------------------------------------------------------------------------------

export type ProductoBase = { id: string; codigo: string; nombre: string };
export type EstadoNegocio = {
  productos: ProductoBase[];
  /** Productos con al menos un precio. */
  conPrecio: Set<string>;
  /** Productos con costo promedio > 0 en alguna ubicación. */
  conCosto: Set<string>;
  /** Cantidad por producto y nombre de ubicación. */
  stock: Map<string, Record<string, number>>;
  categorias: string[];
};

export type FilaPrecio = {
  fila: number;
  codigo: string;
  nombre: string;
  ubicacion: string;
  stock: number;
  costo: number | null;
  contado: number | null;
};

/**
 * Monto de una celda: número > 0 o null. Acepta coma decimal. Un texto como "1.250" o "1,250" es ambiguo (¿1,25 o
 * 1250?): null, y va a `ilegibles`. Una celda numérica de Excel (`esNumero`) ya viene sin separador de miles.
 */
export function parsearMonto(texto: string, esNumero = false): number | null {
  if (!esNumero && /^\d{1,3}([.,]\d{3})+$/.test(texto.trim())) return null;
  const limpio = texto.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(limpio)) return null;
  const n = Number(limpio);
  return n > 0 ? n : null;
}

export { nombreNormalizado };
// toPrecision(12) absorbe el error de coma flotante de los empates (12.524999999999999 es 12.525 escrito a mano).
export const redondear = (n: number, d: number): number => Math.round(Number((n * 10 ** d).toPrecision(12))) / 10 ** d;

/** Une las filas aceptadas del plan con los precios de sus celdas. `ilegibles`: celda con texto que no es un monto. */
export function filasConPrecio(crudas: FilaCruda[], plan: Plan) {
  const porFila = new Map(crudas.map((f) => [f.fila, f]));
  const ilegibles: { fila: number; codigo: string; campo: CampoPrecio; texto: string }[] = [];
  const filas: FilaPrecio[] = plan.aceptadas.map((p) => {
    const celdas = porFila.get(p.fila)?.precios;
    const monto = (campo: CampoPrecio) => {
      const texto = celdas?.[campo].texto.trim() ?? "";
      const valor = parsearMonto(texto, celdas?.[campo].esNumero);
      // "0" es un valor válido de "sin precio"; solo se avisa lo que no es número.
      if (valor === null && texto !== "" && !/^0+([.,]0+)?$/.test(texto))
        ilegibles.push({ fila: p.fila, codigo: p.codigo, campo, texto });
      return valor;
    };
    return {
      fila: p.fila,
      codigo: p.codigo,
      nombre: p.nombre,
      ubicacion: p.ubicacion,
      stock: p.stock,
      costo: monto("costo"),
      contado: monto("contado"),
    };
  });
  return { filas, ilegibles };
}

export type ItemPrecio = { fila: number; codigo: string; productoId: string; monto: number };
export type PlanPrecios = {
  filasPlanilla: number;
  precios: ItemPrecio[];
  costos: ItemPrecio[];
  sinProductoEnBase: { fila: number; codigo: string; nombre: string }[];
  nombreDistinto: { fila: number; codigo: string; nombrePlanilla: string; nombreBase: string }[];
  conPrecioPrevio: { fila: number; codigo: string }[];
  conCostoPrevio: { fila: number; codigo: string }[];
  sinCosto: { fila: number; codigo: string }[];
  sinContado: { fila: number; codigo: string }[];
  contadoNoEs125: { fila: number; codigo: string; costo: number; contado: number }[];
  emparejadas: number;
  stock: {
    diferencias: {
      fila: number;
      codigo: string;
      nombre: string;
      ubicacionPlanilla: string;
      planilla: number;
      base: number;
      porUbicacion: Record<string, number>;
    }[];
    totalPlanilla: number;
    totalBase: number;
  };
  categoriasNuevas: string[];
  codigosEnBaseNoEnPlanilla: string[];
};

export function planificarPrecios(filas: FilaPrecio[], estado: EstadoNegocio, plan: Plan): PlanPrecios {
  const baseDe = new Map(estado.productos.map((p) => [p.codigo, p]));
  const r: PlanPrecios = {
    filasPlanilla: filas.length,
    precios: [],
    costos: [],
    sinProductoEnBase: [],
    nombreDistinto: [],
    conPrecioPrevio: [],
    conCostoPrevio: [],
    sinCosto: [],
    sinContado: [],
    contadoNoEs125: [],
    emparejadas: 0,
    stock: { diferencias: [], totalPlanilla: 0, totalBase: 0 },
    categoriasNuevas: [],
    codigosEnBaseNoEnPlanilla: [],
  };
  for (const f of filas) {
    const { fila, codigo } = f;
    if (f.costo === null) r.sinCosto.push({ fila, codigo });
    if (f.contado === null) r.sinContado.push({ fila, codigo });
    if (f.costo !== null && f.contado !== null && Math.abs(f.contado - f.costo * 1.25) > 0.01)
      r.contadoNoEs125.push({ fila, codigo, costo: f.costo, contado: f.contado });

    const base = baseDe.get(codigo);
    if (!base) {
      r.sinProductoEnBase.push({ fila, codigo, nombre: f.nombre });
      continue;
    }
    if (nombreNormalizado(base.nombre) !== nombreNormalizado(f.nombre)) {
      r.nombreDistinto.push({ fila, codigo, nombrePlanilla: f.nombre, nombreBase: base.nombre });
      continue;
    }
    r.emparejadas++;
    if (f.contado !== null) {
      if (estado.conPrecio.has(base.id)) r.conPrecioPrevio.push({ fila, codigo });
      else r.precios.push({ fila, codigo, productoId: base.id, monto: redondear(f.contado, 2) });
    }
    if (f.costo !== null) {
      if (estado.conCosto.has(base.id)) r.conCostoPrevio.push({ fila, codigo });
      else r.costos.push({ fila, codigo, productoId: base.id, monto: redondear(f.costo, 4) });
    }

    const porUbicacion = estado.stock.get(base.id) ?? {};
    const total = Object.values(porUbicacion).reduce((a, b) => a + b, 0);
    r.stock.totalPlanilla += f.stock;
    r.stock.totalBase += total;
    if (total !== f.stock || (porUbicacion[f.ubicacion] ?? 0) !== f.stock)
      r.stock.diferencias.push({
        fila,
        codigo,
        nombre: f.nombre,
        ubicacionPlanilla: f.ubicacion,
        planilla: f.stock,
        base: total,
        porUbicacion,
      });
  }
  const enBase = new Set(estado.categorias.map(claveCategoria));
  r.categoriasNuevas = plan.categorias.filter((c) => !enBase.has(claveCategoria(c)));
  const codigos = new Set(filas.map((f) => f.codigo));
  r.codigosEnBaseNoEnPlanilla = estado.productos.map((p) => p.codigo).filter((c) => !codigos.has(c));
  return r;
}

// Red ---------------------------------------------------------------------------------------------------------------

const Producto = z.object({ id: z.guid(), codigo: z.string(), nombre: z.string(), marca: z.string().nullable(), modelo: z.string().nullable() });
const Precio = z.object({ producto_id: z.guid() });
const Stock = z.object({ producto_id: z.guid(), ubicacion_id: z.guid(), cantidad: z.number() });
const Ubic = z.object({ id: z.guid(), nombre: z.string() });
const Categoria = z.object({ nombre: z.string() });
const Costo = z.object({ producto_id: z.guid(), costo_promedio: z.number().nullable() });

export async function leerNegocio(cliente: Cliente, negocioId: string): Promise<EstadoNegocio> {
  const de = (tabla: string, columnas: string, orden: string) => (d: number, h: number) =>
    cliente.from(tabla).select(columnas).eq("negocio_id", negocioId).order(orden).range(d, h);
  const productos = await leerTodo(de("productos", "id, codigo, nombre, marca, modelo", "id"), Producto);
  const precios = await leerTodo(
    (d, h) => cliente.from("producto_precios").select("producto_id, lista").eq("negocio_id", negocioId).order("producto_id").order("lista").range(d, h),
    Precio,
  );
  const ubicaciones = new Map((await leerTodo(de("ubicaciones", "id, nombre", "id"), Ubic)).map((u) => [u.id, u.nombre]));
  const filasStock = await leerTodo(
    (d, h) => cliente.from("stock").select("producto_id, ubicacion_id, cantidad").eq("negocio_id", negocioId).order("producto_id").order("ubicacion_id").range(d, h),
    Stock,
  );
  const categorias = await leerTodo(de("categorias", "nombre", "id"), Categoria);

  // costos_stock devuelve una fila por producto y ubicación y PostgREST corta en 1000: se pide por lotes de ids.
  const conCosto = new Set<string>();
  for (let i = 0; i < productos.length; i += LOTE_COSTOS) {
    const { data, error } = await cliente.rpc("costos_stock", {
      p_negocio_id: negocioId,
      p_producto_ids: productos.slice(i, i + LOTE_COSTOS).map((p) => p.id),
    });
    if (error) throw new Error(error.message);
    for (const c of z.array(Costo).parse(data)) if ((c.costo_promedio ?? 0) > 0) conCosto.add(c.producto_id);
  }
  const stock = new Map<string, Record<string, number>>();
  for (const s of filasStock) {
    const nombre = ubicaciones.get(s.ubicacion_id) ?? s.ubicacion_id;
    stock.set(s.producto_id, { ...stock.get(s.producto_id), [nombre]: s.cantidad });
  }
  return {
    productos,
    conPrecio: new Set(precios.map((p) => p.producto_id)),
    conCosto,
    stock,
    categorias: categorias.map((c) => c.nombre),
  };
}

export type Fallida = { fila: number; codigo: string; campo: "precio" | "costo"; error: string };
const codigoErp = (mensaje: string): string | null => /ERP_[A-Z_]+/.exec(mensaje)?.[0] ?? null;

/** Lo cargado hasta ahora: `enLotes` lo va llenando, así un aborto a mitad no pierde la cuenta. */
type Avance = { cargados: number; fallidas: Fallida[] };

/** Por lotes; un error ERP_* del lote reintenta fila por fila. Cualquier otro error (red, sesión) aborta. */
async function enLotes(
  items: ItemPrecio[],
  campo: Fallida["campo"],
  tamano: number,
  llamar: (lote: ItemPrecio[]) => PromiseLike<{ error: { message: string } | null }>,
  avance: Avance,
): Promise<void> {
  for (let i = 0; i < items.length; i += tamano) {
    const lote = items.slice(i, i + tamano);
    const { error } = await llamar(lote);
    if (!error) {
      avance.cargados += lote.length;
      continue;
    }
    const codigo = codigoErp(error.message);
    if (!codigo || codigo === "ERP_SIN_PERMISO") throw new Error(error.message);
    for (const item of lote) {
      const { error: e } = await llamar([item]);
      if (!e) avance.cargados++;
      else {
        const c = codigoErp(e.message);
        if (!c || c === "ERP_SIN_PERMISO") throw new Error(e.message);
        avance.fallidas.push({ fila: item.fila, codigo: item.codigo, campo, error: c });
      }
    }
  }
}

export type Opciones = {
  archivo: string;
  negocioId: string;
  /** Sesión de un usuario con permisos sobre el negocio. */
  cliente: Cliente;
  escribir: boolean;
  rutaReporte: string;
  /** Solo las filas de este rango de la planilla. */
  filas?: Rango;
  /** Con `filas`: mismo recodificado que `importar`. Aquí los códigos nuevos YA deben existir (se cargaron antes): no hay guarda de ocupados. */
  codigoDesde?: number;
};

export async function cargarPrecios({ archivo, negocioId, cliente, escribir, rutaReporte, filas: rango, codigoDesde }: Opciones) {
  // Esqueleto primero (0600): si la ruta no es escribible, falla ahora y no tras escribir en la base.
  guardar(rutaReporte, { modo: escribir ? "real" : "seco", negocioId, completo: false });
  const leida = await leerPlanilla(archivo);
  const { columnasPrecio } = leida;
  const { filas: crudas, mapa } = acotarFilas(leida.filas, { filas: rango, codigoDesde });
  if (columnasPrecio.length === 0)
    throw new Error('La planilla no trae las columnas "Precio costo (Bs)" ni "Precio contado (Bs)" en la hoja Productos');
  const plan = construirPlan(crudas);
  const { filas, ilegibles } = filasConPrecio(crudas, plan);
  const estado = await leerNegocio(cliente, negocioId);
  const p = planificarPrecios(filas, estado, plan);
  // En seco con recorte, 0 emparejadas es el caso normal de las filas nuevas (aún sin producto): el reporte lo dice
  // en sinProductoEnBase (bueno) o nombreDistinto (malo). Si se escribe, 0 emparejadas sí es señal de negocio ajeno.
  const sinEmparejar = p.filasPlanilla > 0 && p.emparejadas === 0 && !(rango && !escribir);
  if (estado.productos.length === 0 || sinEmparejar)
    throw new Error("El usuario no ve productos de ese negocio o el negocio es otro: no se escribió nada");

  const a: Avance = { cargados: 0, fallidas: [] };
  const b: Avance = { cargados: 0, fallidas: [] };
  const armar = (error: string | null) => ({
    modo: escribir ? "real" : "seco",
    negocioId,
    generado: new Date().toISOString(),
    completo: error === null,
    error,
    columnasPrecio,
    recodificacion: mapa,
    conteos: {
      filasPlanilla: p.filasPlanilla,
      emparejadas: p.emparejadas,
      sinProductoEnBase: p.sinProductoEnBase.length,
      nombreDistinto: p.nombreDistinto.length,
      preciosACargar: p.precios.length,
      preciosCargados: a.cargados,
      costosACargar: p.costos.length,
      costosCargados: b.cargados,
      conPrecioPrevio: p.conPrecioPrevio.length,
      conCostoPrevio: p.conCostoPrevio.length,
      sinCosto: p.sinCosto.length,
      sinContado: p.sinContado.length,
      contadoNoEs125: p.contadoNoEs125.length,
      ilegibles: ilegibles.length,
      fallidas: a.fallidas.length + b.fallidas.length,
    },
    detalle: {
      sinProductoEnBase: p.sinProductoEnBase,
      nombreDistinto: p.nombreDistinto,
      precios: p.precios,
      costos: p.costos,
      conPrecioPrevio: p.conPrecioPrevio,
      conCostoPrevio: p.conCostoPrevio,
      sinCosto: p.sinCosto,
      sinContado: p.sinContado,
      contadoNoEs125: p.contadoNoEs125,
      ilegibles,
      fallidas: [...a.fallidas, ...b.fallidas],
    },
    stock: p.stock,
    categoriasNuevas: p.categoriasNuevas,
    // Con --filas casi toda la base queda fuera de la planilla recortada: listarlo no dice nada.
    codigosEnBaseNoEnPlanilla: rango ? [] : p.codigosEnBaseNoEnPlanilla,
    ...(rango && { notaCodigosEnBase: "no se listan con --filas" }),
  });

  // Si la escritura aborta a mitad, el reporte igual queda con lo cargado hasta ahí y el mensaje del error.
  let error: string | null = null;
  try {
    if (escribir) {
      await enLotes(p.precios, "precio", LOTE, (lote) =>
        cliente.rpc("guardar_precios", {
          p_negocio_id: negocioId,
          p_items: lote.map((i) => ({ producto_id: i.productoId, moneda: "BOB", precios: { contado: i.monto } })),
        }),
        a,
      );
      await enLotes(p.costos, "costo", LOTE, (lote) =>
        cliente.rpc("fijar_costos", {
          p_negocio_id: negocioId,
          p_items: lote.map((i) => ({ producto_id: i.productoId, costo: i.monto })),
          p_motivo: MOTIVO,
        }),
        b,
      );
    }
  } catch (e) {
    error = e instanceof Error ? e.message : "desconocido";
    throw e;
  } finally {
    guardar(rutaReporte, armar(error));
  }
  return armar(null);
}

// 0600: lista filas del cliente; la CLI exige que la ruta quede fuera de un repo.
export function guardar(ruta: string, reporte: object): void {
  writeFileSync(ruta, JSON.stringify(reporte, null, 2), { mode: 0o600 });
  chmodSync(ruta, 0o600);
}

// CLI ---------------------------------------------------------------------------------------------------------------

// Zod no incluye los valores en sus mensajes: ni la URL ni las claves llegan a la consola. SERVICE_ROLE se ignora.
export const Entorno = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_ANON_KEY: z.string().min(20),
  ERP_CORREO: z.email(),
  ERP_CLAVE: z.string().min(1),
});

async function cli(): Promise<number> {
  const { values } = parseArgs({
    options: {
      archivo: { type: "string" },
      negocio: { type: "string" },
      reporte: { type: "string" },
      filas: { type: "string" },
      "codigo-desde": { type: "string" },
      escribir: { type: "boolean", default: false },
      produccion: { type: "boolean", default: false },
    },
    strict: true,
  });
  const negocio = z.guid().safeParse(values.negocio);
  if (!values.archivo || !negocio.success || !values.reporte) {
    console.error("Uso: node src/precios.ts --archivo <xlsx> --negocio <uuid> --reporte <ruta.json> [--filas <desde>-<hasta> [--codigo-desde <n>]] [--escribir] [--produccion]");
    return 1;
  }
  if (rutaDentroDeRepo(values.reporte)) {
    console.error("--reporte queda dentro de un repo git. Indica una ruta fuera del repo");
    return 1;
  }
  let recorte: ReturnType<typeof parsearRecorte>;
  try {
    recorte = parsearRecorte(values.filas, values["codigo-desde"]);
  } catch (e) {
    console.error(e instanceof Error ? e.message : "opciones inválidas");
    return 1;
  }
  const entorno = Entorno.safeParse(process.env);
  if (!entorno.success) {
    console.error("Faltan SUPABASE_URL, SUPABASE_ANON_KEY, ERP_CORREO o ERP_CLAVE en el entorno, o no son válidas");
    return 1;
  }
  if (!esUrlLocal(entorno.data.SUPABASE_URL) && !values.produccion) {
    console.error("La URL no es local. Para operar sobre un proyecto remoto hace falta --produccion");
    return 1;
  }
  const cliente = createClient(entorno.data.SUPABASE_URL, entorno.data.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: true },
  });
  const { error } = await cliente.auth.signInWithPassword({
    email: entorno.data.ERP_CORREO,
    password: entorno.data.ERP_CLAVE,
  });
  if (error) throw new Error(`No se pudo iniciar sesión: ${error.message}`);

  const r = await cargarPrecios({
    archivo: values.archivo,
    negocioId: negocio.data,
    cliente,
    escribir: values.escribir,
    rutaReporte: values.reporte,
    ...recorte,
  });
  console.log(`Modo: ${r.modo}; columnas de precio: ${r.columnasPrecio.join(", ")}`);
  for (const [k, v] of Object.entries(r.conteos)) console.log(`${k}: ${v}`);
  console.log(`Stock: diferencias ${r.stock.diferencias.length}, planilla ${r.stock.totalPlanilla}, base ${r.stock.totalBase}`);
  console.log(`Categorías nuevas: ${r.categoriasNuevas.length}; códigos en base y no en planilla: ${r.codigosEnBaseNoEnPlanilla.length}`);
  console.log("Reporte escrito en el archivo indicado");
  return r.conteos.fallidas === 0 && r.conteos.ilegibles === 0 ? 0 : 2;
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
