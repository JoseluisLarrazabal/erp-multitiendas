import ExcelJS from "exceljs";
import { sinAcentos } from "./reglas.ts";

// Una celda leída: siempre texto, más si la celda guardaba un número (el cero inicial ya se perdió).
export type Celda = { texto: string; esNumero: boolean };

export const CAMPOS = [
  "codigo",
  "barras",
  "nombre",
  "marca",
  "modelo",
  "categoria",
  "stock",
  "ubicacion",
] as const;
export type Campo = (typeof CAMPOS)[number];

// Columnas de precio de la planilla nueva: opcionales, una planilla vieja sin ellas se lee igual.
export const CAMPOS_PRECIO = ["costo", "contado"] as const;
export type CampoPrecio = (typeof CAMPOS_PRECIO)[number];
const ENCABEZADOS_PRECIO: Record<CampoPrecio, string> = {
  costo: "precio costo (bs)",
  contado: "precio contado (bs)",
};

export type FilaCruda = {
  /** Número de fila como en Sheets (la 1 es el encabezado). */
  fila: number;
  celdas: Record<Campo, Celda>;
  /** Ausente (o celdas vacías) si la planilla no trae las columnas de precio. */
  precios?: Record<CampoPrecio, Celda>;
  /** Celdas con valor en toda la fila, de cualquier columna: detecta la fila suelta. */
  valores: number;
  /** Alguna celda de la fila (de cualquier columna) contiene "ejemplo", sin distinguir mayúsculas ni acentos. */
  marcaEjemplo: boolean;
};

const ENCABEZADOS: Record<Campo, string[]> = {
  codigo: ["código interno"],
  barras: ["código de barras"],
  nombre: ["descripción"],
  marca: ["marca"],
  modelo: ["modelo"],
  categoria: ["categoría"],
  stock: ["stock actual"],
  ubicacion: ["ubicacion", "ubicación"],
};

export const HOJA_PRODUCTOS = "Productos";

function aCelda(celda: ExcelJS.Cell): Celda {
  const v = celda.value;
  const numero =
    typeof v === "number"
      ? v
      : v !== null && typeof v === "object" && "result" in v && typeof v.result === "number"
        ? v.result
        : null;
  if (numero !== null) return { texto: String(numero), esNumero: true };
  return { texto: celda.text ?? "", esNumero: false };
}

export const leerProductos = async (ruta: string): Promise<FilaCruda[]> => (await leerPlanilla(ruta)).filas;

// Lectura en streaming: las 292 fotos embebidas no se cargan en memoria.
// `columnasPrecio`: las de precio que trae el encabezado (una planilla vieja no trae ninguna).
export async function leerPlanilla(ruta: string): Promise<{ filas: FilaCruda[]; columnasPrecio: CampoPrecio[] }> {
  const lector = new ExcelJS.stream.xlsx.WorkbookReader(ruta, {
    sharedStrings: "cache",
    styles: "cache",
    worksheets: "emit",
    hyperlinks: "ignore",
    entries: "ignore",
  });
  const filas: FilaCruda[] = [];
  let columnas: Record<Campo, number> | null = null;
  const columnasPrecio: Partial<Record<CampoPrecio, number>> = {};
  let encontrada = false;

  // Hay que recorrer TODAS las hojas hasta el final, y consumir las ajenas: exceljs bufferea cada hoja en un archivo
  // temporal y lo borra al pasar a la siguiente; una hoja sin consumir (o un `return` antes de tiempo) deja que el
  // borrado gane a la apertura diferida del stream y estalla como ENOENT no capturado.
  for await (const hoja of lector) {
    // Los tipos de exceljs no declaran `name` en WorksheetReader, pero existe (verificado con 4.4.0).
    if ((hoja as unknown as { name: string }).name !== HOJA_PRODUCTOS) {
      for await (const _ of hoja);
      continue;
    }
    encontrada = true;
    for await (const fila of hoja) {
      if (fila.number === 1) {
        const faltan: string[] = [];
        const encontrado: Partial<Record<Campo, number>> = {};
        for (const campo of CAMPOS) {
          const posicion = (fila.values as unknown[]).findIndex(
            (v, i) =>
              i > 0 &&
              typeof v === "string" &&
              ENCABEZADOS[campo].includes(v.trim().replace(/\s+/g, " ").toLowerCase()),
          );
          if (posicion > 0) encontrado[campo] = posicion;
          else faltan.push(campo);
        }
        if (faltan.length > 0)
          throw new Error(`Faltan columnas en Productos: ${faltan.join(", ")}`);
        for (const campo of CAMPOS_PRECIO) {
          const posicion = (fila.values as unknown[]).findIndex(
            (v, i) =>
              i > 0 &&
              typeof v === "string" &&
              v.trim().replace(/\s+/g, " ").toLowerCase() === ENCABEZADOS_PRECIO[campo],
          );
          if (posicion > 0) columnasPrecio[campo] = posicion;
        }
        columnas = encontrado as Record<Campo, number>;
        continue;
      }
      if (!columnas) throw new Error("La hoja Productos no tiene encabezado en la fila 1");
      let valores = 0;
      let marcaEjemplo = false;
      fila.eachCell({ includeEmpty: false }, (c) => {
        const texto = aCelda(c).texto;
        if (texto.trim() !== "") valores++;
        if (sinAcentos(texto).includes("ejemplo")) marcaEjemplo = true;
      });
      if (valores === 0) continue;
      const celdas = Object.fromEntries(
        CAMPOS.map((campo) => [campo, aCelda(fila.getCell(columnas![campo]))]),
      ) as Record<Campo, Celda>;
      const vacia: Celda = { texto: "", esNumero: false };
      const precios = Object.fromEntries(
        CAMPOS_PRECIO.map((campo) => {
          const columna = columnasPrecio[campo];
          return [campo, columna ? aCelda(fila.getCell(columna)) : vacia];
        }),
      ) as Record<CampoPrecio, Celda>;
      filas.push({ fila: fila.number, celdas, precios, valores, marcaEjemplo });
    }
  }
  if (!encontrada) throw new Error(`No existe la hoja ${HOJA_PRODUCTOS}`);
  return { filas, columnasPrecio: CAMPOS_PRECIO.filter((c) => columnasPrecio[c] !== undefined) };
}

// Recorte de la planilla (--filas / --codigo-desde) -------------------------------------------------------------------

export type Rango = { desde: number; hasta: number };
export type Recodificacion = { fila: number; original: string; nuevo: string };

/** "600-719" → rango de filas de la planilla (como en Sheets; la 1 es el encabezado). */
export function parsearRango(texto: string): Rango {
  const m = /^(\d+)-(\d+)$/.exec(texto.trim());
  const desde = Number(m?.[1]);
  const hasta = Number(m?.[2]);
  if (!m || desde < 2 || hasta < desde) throw new Error("--filas debe ser <desde>-<hasta>, con desde >= 2 y hasta >= desde");
  return { desde, hasta };
}

/**
 * Deja solo las filas del rango y, con `codigoDesde`, reemplaza el código de cada fila con código por n, n+1, … en
 * orden de fila (las filas sin código no gastan número y siguen rechazándose). Puro y compartido por main y precios.
 * Sin rango no hay recodificado: renumerar toda la planilla sería casi siempre un error.
 */
export function acotarFilas(
  crudas: FilaCruda[],
  opciones: { filas?: Rango; codigoDesde?: number },
): { filas: FilaCruda[]; mapa: Recodificacion[] } {
  const { filas: rango, codigoDesde } = opciones;
  if (codigoDesde !== undefined && !rango) throw new Error("--codigo-desde exige --filas");
  if (codigoDesde !== undefined && (!Number.isInteger(codigoDesde) || codigoDesde < 1))
    throw new Error("--codigo-desde debe ser un entero >= 1");
  const enRango = rango ? crudas.filter((f) => f.fila >= rango.desde && f.fila <= rango.hasta) : crudas;
  if (codigoDesde === undefined) return { filas: enRango, mapa: [] };
  const mapa: Recodificacion[] = [];
  const filas = [...enRango]
    .sort((a, b) => a.fila - b.fila)
    .map((f) => {
      const original = f.celdas.codigo.texto.trim();
      if (original === "") return f;
      const nuevo = String(codigoDesde + mapa.length);
      mapa.push({ fila: f.fila, original, nuevo });
      return { ...f, celdas: { ...f.celdas, codigo: { texto: nuevo, esNumero: false } } };
    });
  return { filas, mapa };
}

/** Opciones de la CLI `--filas` y `--codigo-desde` (texto) → valores, igual en main y precios. */
export function parsearRecorte(filas?: string, codigoDesde?: string): { filas?: Rango; codigoDesde?: number } {
  // Solo convierte el texto; `acotarFilas` valida (un texto raro da NaN y ahí se rechaza).
  return {
    ...(filas !== undefined && { filas: parsearRango(filas) }),
    ...(codigoDesde !== undefined && { codigoDesde: /^\d+$/.test(codigoDesde.trim()) ? Number(codigoDesde) : NaN }),
  };
}
