// Características de un producto (pulgadas, litros...). La base las lee del nombre (public.caracteristicas_de): aquí
// solo se validan, se muestran y se arman los filtros del panel.
import { z } from "zod";

export const CLAVES = [
  "pulgadas",
  "litros",
  "ml",
  "kg",
  "watts",
  "hornillas",
  "velocidades",
  "piezas",
  "cm",
] as const;
export type Clave = (typeof CLAVES)[number];
export type Caracteristicas = Partial<Record<Clave, number>>;

export const ETIQUETA_CARACTERISTICA: Record<Clave, string> = {
  pulgadas: "Pulgadas",
  litros: "Litros",
  ml: "Mililitros",
  kg: "Kilos",
  watts: "Watts",
  hornillas: "Hornillas",
  velocidades: "Velocidades",
  piezas: "Piezas",
  cm: "Centímetros",
};

const SUFIJO: Record<Clave, string> = {
  pulgadas: '"',
  litros: " L",
  ml: " ml",
  kg: " kg",
  watts: " W",
  hornillas: " hornillas",
  velocidades: " velocidades",
  piezas: " piezas",
  cm: " cm",
};
const SINGULAR: Partial<Record<Clave, string>> = {
  hornillas: " hornilla",
  velocidades: " velocidad",
  piezas: " pieza",
};

export const formatearCaracteristica = (clave: Clave, valor: number) =>
  `${String(valor).replace(".", ",")}${(valor === 1 && SINGULAR[clave]) || SUFIJO[clave]}`;

const porClave = <T>(valor: T) =>
  Object.fromEntries(CLAVES.map((c) => [c, valor])) as Record<Clave, T>;

// Lo que llega de la base o de IndexedDB: solo claves conocidas, las demás se descartan.
export const caracteristicasSchema = z.object(porClave(z.number().optional()));
// Parámetros de URL (?pulgadas=32): lo que no sea un número se ignora.
export const camposCaracteristicas = porClave(
  z
    .string()
    .regex(/^\d{1,5}(\.\d{1,3})?$/)
    .transform(Number)
    .optional()
    .catch(undefined),
);

// Solo las características de un objeto que trae más cosas (los filtros de una pantalla).
export const caracteristicasDe = (f: Caracteristicas): Caracteristicas =>
  Object.fromEntries(CLAVES.flatMap((c) => (f[c] === undefined ? [] : [[c, f[c]]])));

export type OpcionCaracteristica = { clave: Clave; valores: number[] };

// Filas de caracteristicas_productos de una categoría. Con un solo valor no hay nada que elegir.
export function opcionesDeFiltro(
  filas: readonly { clave: string | null; valor: number | null }[],
): OpcionCaracteristica[] {
  return CLAVES.flatMap((clave) => {
    const valores = filas
      .flatMap((f) => (f.clave === clave && f.valor !== null ? [f.valor] : []))
      .sort((a, b) => a - b);
    return valores.length < 2 ? [] : [{ clave, valores }];
  });
}

// Descarta lo que no se puede elegir en la categoría (p. ej. al cambiar de categoría): filtraría sin verse y la lista
// saldría vacía sin explicación.
export function conOpcionesVigentes<T extends Caracteristicas>(
  filtros: T,
  opciones: readonly OpcionCaracteristica[],
): T {
  const salida = { ...filtros };
  for (const c of CLAVES) {
    const v = salida[c];
    if (v !== undefined && !opciones.some((o) => o.clave === c && o.valores.includes(v)))
      delete salida[c];
  }
  return salida;
}
