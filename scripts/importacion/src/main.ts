import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  evaluarGuarda,
  idsConInicial,
  productosPorCodigo,
  escribir,
  leerEstado,
  type Cliente,
  type EstadoBase,
  type ResultadoEscritura,
} from "./escribir.ts";
import { escribirFotos, leerFotos, planificarFotos, type ResultadoFotos } from "./fotos.ts";
import { acotarFilas, leerProductos, parsearRecorte, type Rango, type Recodificacion } from "./leer.ts";
import { construirPlan } from "./plan.ts";
import {
  armarReporte,
  escribirReporte,
  resumenConsola,
  rutaDentroDeRepo,
  type Reporte,
} from "./reporte.ts";

export type Opciones = {
  archivo: string;
  negocioId: string;
  /** Sin cliente (corrida seca) no se toca la base. */
  cliente: Cliente | null;
  rutaReporte: string;
  /** Filas que debería dar la planilla (aceptadas + rechazadas): si no cuadra, la conciliación da DIF. */
  esperadas?: number;
  /** Solo sube y asigna fotos a productos que ya existen: no crea categorías ni productos ni registra stock. */
  soloFotos?: boolean;
  /** Limita la importación a estas filas de la planilla; las demás no se escriben ni cuentan en la conciliación. */
  filas?: Rango;
  /** Con `filas`: el código de cada fila del rango pasa a ser n, n+1, … */
  codigoDesde?: number;
};

export type ReporteImportacion = Reporte & { recodificacion: Recodificacion[] };

export async function importar({
  archivo,
  negocioId,
  cliente,
  rutaReporte,
  esperadas,
  soloFotos = false,
  filas,
  codigoDesde,
}: Opciones): Promise<ReporteImportacion> {
  const { filas: crudas, mapa } = acotarFilas(await leerProductos(archivo), { filas, codigoDesde });
  const plan = construirPlan(crudas);
  const leida = await leerFotos(archivo);
  // Las fotos de otras filas no son de este recorte: sin esto saldrían como avisos "foto_fila_sin_producto".
  const leidas = filas
    ? { ...leida, anclas: leida.anclas.filter((a) => a.fila >= filas.desde && a.fila <= filas.hasta) }
    : leida;
  const planFotos = planificarFotos(plan, leidas);
  let escritura: ResultadoEscritura | null = null;
  let escrituraFotos: ResultadoFotos | null = null;
  let estado: EstadoBase | null = null;
  if (cliente) {
    // Antes de cualquier escritura (incluidas las fotos): un recorte no puede tocar productos ajenos.
    if (filas) {
      const existentes = await productosPorCodigo(cliente, negocioId, plan.aceptadas.map((p) => p.codigo));
      const conInicial = soloFotos ? new Set<string>() : await idsConInicial(cliente, negocioId, [...existentes.values()].map((e) => e.id));
      const g = evaluarGuarda(plan.aceptadas, existentes, conInicial, soloFotos);
      if (g.ajenos.length > 0)
        throw new Error(`--filas: ${g.ajenos.length} códigos ya son de otro producto (${g.ajenos.slice(0, 5).join(", ")}…): no se escribió nada. Usa --codigo-desde`);
      if (g.sinInicial.length > 0)
        throw new Error(`--filas: ${g.sinInicial.length} productos propios no tienen stock inicial y se les sumaría (${g.sinInicial.slice(0, 5).join(", ")}…): no se escribió nada`);
    }
    if (!soloFotos) escritura = await escribir(cliente, negocioId, plan);
    escrituraFotos = await escribirFotos(cliente, negocioId, planFotos, leidas.imagenes, soloFotos);
    estado = await leerEstado(
      cliente,
      negocioId,
      plan.aceptadas.map((p) => p.codigo),
      planFotos.asociadas.map((a) => a.codigo),
    );
  }
  const reporte = armarReporte(plan, cliente ? "real" : "seco", escritura, estado, esperadas, {
    plan: planFotos,
    escritura: escrituraFotos,
  });
  const completo = { ...reporte, recodificacion: mapa };
  escribirReporte(rutaReporte, completo);
  return completo;
}

const LOCALES = new Set(["localhost", "127.0.0.1", "[::1]"]);
export const esUrlLocal = (url: string): boolean => LOCALES.has(new URL(url).hostname);

const Entorno = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),
});

async function cli(): Promise<number> {
  const { values } = parseArgs({
    options: {
      archivo: { type: "string" },
      negocio: { type: "string" },
      seco: { type: "boolean", default: false },
      reporte: { type: "string" },
      esperadas: { type: "string" },
      produccion: { type: "boolean", default: false },
      "solo-fotos": { type: "boolean", default: false },
      filas: { type: "string" },
      "codigo-desde": { type: "string" },
    },
    strict: true,
  });
  const negocio = z.guid().safeParse(values.negocio);
  const esperadas =
    values.esperadas === undefined ? undefined : /^\d+$/.test(values.esperadas) ? Number(values.esperadas) : NaN;
  if (!values.archivo || !negocio.success || !values.reporte || Number.isNaN(esperadas)) {
    console.error(
      "Uso: node src/main.ts --archivo <xlsx> --negocio <uuid> --reporte <ruta.json> [--esperadas <n>] [--seco] [--solo-fotos] [--filas <desde>-<hasta> [--codigo-desde <n>]] [--produccion]",
    );
    return 1;
  }
  let recorte: ReturnType<typeof parsearRecorte>;
  try {
    recorte = parsearRecorte(values.filas, values["codigo-desde"]);
  } catch (e) {
    console.error(e instanceof Error ? e.message : "opciones inválidas");
    return 1;
  }
  // Antes de tocar la base: el reporte lista filas del cliente y no puede acabar en un repo.
  if (rutaDentroDeRepo(values.reporte)) {
    console.error("--reporte queda dentro de un repo git. Indica una ruta fuera del repo");
    return 1;
  }

  let cliente: Cliente | null = null;
  if (!values.seco) {
    // Los mensajes de error de Zod no incluyen los valores: ni la URL ni la clave llegan a la consola.
    const entorno = Entorno.safeParse(process.env);
    if (!entorno.success) {
      console.error(
        "Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno, o no son válidas",
      );
      return 1;
    }
    if (!esUrlLocal(entorno.data.SUPABASE_URL) && !values.produccion) {
      console.error(
        "La URL no es local. Para escribir en un proyecto remoto hace falta --produccion",
      );
      return 1;
    }
    cliente = createClient(entorno.data.SUPABASE_URL, entorno.data.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  const reporte = await importar({
    archivo: values.archivo,
    negocioId: negocio.data,
    cliente,
    rutaReporte: values.reporte,
    esperadas,
    soloFotos: values["solo-fotos"],
    ...recorte,
  });
  for (const linea of resumenConsola(reporte)) console.log(linea);
  console.log("Reporte escrito en el archivo indicado");
  return reporte.conciliacion.every((c) => c.ok) ? 0 : 2;
}

// Ejecución directa (`node src/main.ts`), no al importarlo desde las pruebas.
if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  cli().then(
    (codigo) => process.exit(codigo),
    (error: unknown) => {
      // Solo el mensaje: un objeto de error de red puede arrastrar cabeceras con la clave.
      console.error(`Error: ${error instanceof Error ? error.message : "desconocido"}`);
      process.exit(1);
    },
  );
}
