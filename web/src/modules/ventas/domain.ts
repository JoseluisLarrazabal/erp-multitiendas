import { CLAVES, type Caracteristicas, type Clave } from "@/lib/caracteristicas";
import { formatearBs } from "@/lib/format/moneda";

// Aritmética de la venta en centavos enteros. Debe coincidir con registrar_venta (20261101190100):
// por línea round(cantidad * precio, 2) - descuento; total = suma de líneas - descuento de la venta.
// Cantidades en milésimas (3 decimales, como numeric(12,3)). Sin float acumulado.

export const LISTAS = ["contado", "mayorista", "minimo", "normal", "express"] as const;
// `credito` no es una lista elegible por línea (LISTAS): toda una venta a crédito va en esa lista (RF-CRE-01).
export type Lista = (typeof LISTAS)[number] | "credito";
export type Unidad = "unidad" | "kg";
export type PreciosCentavos = Record<Lista, number | null>;

export const ETIQUETA_LISTA: Record<Lista, string> = {
  contado: "Contado",
  credito: "Crédito",
  mayorista: "Mayorista",
  minimo: "Mínimo",
  normal: "Normal",
  express: "Exprés",
};

export const aCentavos = (bolivianos: number) => Math.round(bolivianos * 100);
export const aBolivianos = (centavos: number) => centavos / 100;
export const bs = (centavos: number) => formatearBs(centavos / 100);
export const aMilesimas = (cantidad: number) => Math.round(cantidad * 1000);

// round() de Postgres redondea .5 hacia arriba (lejos de cero); todo aquí es positivo.
export const brutoLinea = (cantidadMilesimas: number, precioCentavos: number) =>
  Math.floor((cantidadMilesimas * precioCentavos + 500) / 1000);

export type EntradaLinea = {
  cantidadMilesimas: number;
  precio: number;
  descuento: number;
  pisoUnitario: number;
};

// Piso unitario = least(minimo, lista elegida); sin precio mínimo, la lista misma.
export const pisoUnitario = (minimo: number | null, lista: number) =>
  minimo === null ? lista : Math.min(minimo, lista);

export type Totales = {
  subtotal: number;
  sumaLineas: number;
  total: number;
  base: number;
  descuentoTotal: number;
  pideDescuento: boolean;
  excedeTope: boolean;
};

// topePorcentaje: negocios.tope_descuento (numeric(5,2)). Comparación entera: desc*100 > base*tope.
export function calcularTotales(
  lineas: readonly EntradaLinea[],
  descuentoVenta: number,
  topePorcentaje: number,
): Totales {
  let subtotal = 0;
  let sumaLineas = 0;
  let base = 0;
  let descuentoTotal = descuentoVenta;
  let pideDescuento = descuentoVenta > 0;
  for (const l of lineas) {
    const bruto = brutoLinea(l.cantidadMilesimas, l.precio);
    const piso = brutoLinea(l.cantidadMilesimas, l.pisoUnitario);
    subtotal += bruto;
    sumaLineas += bruto - l.descuento;
    base += Math.max(bruto, piso);
    descuentoTotal += l.descuento + Math.max(piso - bruto, 0);
    if (l.descuento > 0 || l.precio < l.pisoUnitario) pideDescuento = true;
  }
  const topeCentesimas = Math.round(topePorcentaje * 100);
  return {
    subtotal,
    sumaLineas,
    total: sumaLineas - descuentoVenta,
    base,
    descuentoTotal,
    pideDescuento,
    excedeTope: descuentoTotal * 10000 > base * topeCentesimas,
  };
}

export { parsearMonto } from "@/lib/format/moneda";

// Descuento general en %: `pct` en centésimas de punto (parsearMonto: 10,5 % = 1050). Centavos hacia abajo: escribir
// exactamente el tope nunca lo excede por redondeo.
export const descuentoDesdePorcentaje = (sumaLineasCentavos: number, pct: number) =>
  Math.floor((sumaLineasCentavos * pct) / 10000);

// Reparto del descuento de la venta entre las líneas. `importe` = total_linea en centavos, en el orden del carrito.
// Replica registrar_venta (20261108160000_credito.sql:923-925 y 1063-1073): el servidor recorre las líneas ordenadas por
// (producto_id, posición en el payload); en ese orden toma el acumulado redondeado round(desc * acum / suma, 2) y cada
// línea recibe la diferencia (suma exacta; el centavo de redondeo cae según ese orden, no el del carrito).
// uuid de Postgres ordena bytewise = hex en minúscula lexicográfico. BigInt: desc * acum excede 2^53.
// Devuelve los repartos en el orden original del carrito.
export function repartirDescuento(
  lineas: readonly { productoId: string; importe: number }[],
  descuentoCentavos: number,
): number[] {
  const suma = lineas.reduce((a, l) => a + l.importe, 0);
  const partes = lineas.map(() => 0);
  if (suma <= 0 || descuentoCentavos <= 0) return partes;
  const S = BigInt(suma);
  const D = BigInt(descuentoCentavos);
  const orden = lineas
    .map((l, i) => ({ id: l.productoId.toLowerCase(), i, importe: l.importe }))
    .sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : x.i - y.i));
  let acum = BigInt(0);
  let previo = BigInt(0);
  for (const l of orden) {
    acum += BigInt(l.importe);
    const asignado = (2n * D * acum + S) / (2n * S);
    partes[l.i] = Number(asignado - previo);
    previo = asignado;
  }
  return partes;
}

export const ETIQUETA_MEDIO: Record<"efectivo" | "qr" | "anticipo", string> = {
  efectivo: "Efectivo",
  qr: "QR",
  anticipo: "Anticipo de reserva",
};

// Entera en `unidad`, hasta 3 decimales en `kg`. Devuelve milésimas, o null si es inválida o cero.
export function parsearCantidad(texto: string, unidad: Unidad): number | null {
  const m = /^(\d{1,6})(?:[.,](\d{1,3}))?$/.exec(texto.trim());
  if (!m) return null;
  if (unidad === "unidad" && m[2] !== undefined) return null;
  const milesimas = Number(m[1]) * 1000 + Number((m[2] ?? "").padEnd(3, "0"));
  return milesimas > 0 ? milesimas : null;
}

// Signo aparte: con negativos (stock en RN-04) `-500 % 1000` y `trunc(-0,5)` perderían el "-" o los decimales.
export function formatearCantidad(milesimas: number): string {
  const signo = milesimas < 0 ? "-" : "";
  const abs = Math.abs(milesimas);
  const entera = Math.trunc(abs / 1000);
  const resto = String(abs % 1000)
    .padStart(3, "0")
    .replace(/0+$/, "");
  return `${signo}${resto ? `${entera},${resto}` : entera}`;
}

export const textoMonto = (centavos: number) =>
  `${Math.trunc(centavos / 100)},${String(centavos % 100).padStart(2, "0")}`;

// Pago: QR parcial o total, el resto en efectivo. El vuelto es solo de pantalla.
export type ResultadoCobro =
  { ok: true; efectivo: number; qr: number; vuelto: number } | { ok: false; error: string };

export function calcularCobro(
  total: number,
  qr: number,
  efectivoRecibido: number,
  qrConfirmado: boolean,
): ResultadoCobro {
  if (qr > total) return { ok: false, error: "El QR no puede superar el total." };
  if (qr > 0 && !qrConfirmado) return { ok: false, error: "Confirma que recibiste el QR." };
  const efectivo = total - qr;
  if (efectivoRecibido < efectivo)
    return { ok: false, error: "El efectivo recibido no alcanza para el saldo." };
  return { ok: true, efectivo, qr, vuelto: efectivoRecibido - efectivo };
}

// Numeración: `prefijo-000123`. El contador guarda el último número usado.
export const formatearNumero = (prefijo: string, secuencia: number) =>
  `${prefijo}-${String(secuencia).padStart(6, "0")}`;

// El número de nota admite 6 dígitos (000001-999999). Pasado ese tope el equipo no puede numerar más notas.
export const MAX_SECUENCIA = 999_999;
export const secuenciaAgotada = (secuencia: number) => secuencia > MAX_SECUENCIA;

// Veces que una venta se renumera ante ERP_NUMERO_DUPLICADO antes de rechazarla.
export const MAX_NUMERO_DUPLICADO = 25;

// Siguiente número a probar: sobre el mayor contador visto (memoria, almacenamiento local, intento anterior), porque
// otra pestaña del mismo equipo pudo avanzarlo.
export const siguienteSecuencia = (...vistos: number[]) => Math.max(0, ...vistos) + 1;

// Búsqueda local (RF-VEN-08, RNF-01). Se normaliza una vez al indexar; por tecla solo la consulta.
export type ProductoPos = {
  id: string;
  codigo: string;
  codigoBarras: string | null;
  nombre: string;
  unidad: Unidad;
  tipo: string;
  controlaSerie: boolean;
  garantiaMeses: number | null;
  precios: PreciosCentavos;
  stockPorUbicacion: Record<string, number>;
  stockTotal: number;
};

export const normalizar = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

// Por id de producto. catalogo_pos no las trae: llegan aparte, como las marcas.
export type CaracteristicasPorProducto = ReadonlyMap<string, Caracteristicas>;

export type Indice = {
  productos: readonly ProductoPos[];
  textos: readonly string[];
  exactos: ReadonlyMap<string, number[]>;
  caracteristicas: CaracteristicasPorProducto;
};

export function crearIndice(
  productos: readonly ProductoPos[],
  marcas: ReadonlyMap<string, string>,
  caracteristicas: CaracteristicasPorProducto = new Map(),
): Indice {
  const exactos = new Map<string, number[]>();
  const anotar = (clave: string, i: number) => {
    const lista = exactos.get(clave);
    if (!lista) exactos.set(clave, [i]);
    else if (!lista.includes(i)) lista.push(i);
  };
  const textos = productos.map((p, i) => {
    anotar(normalizar(p.codigo), i);
    if (p.codigoBarras) anotar(normalizar(p.codigoBarras), i);
    return normalizar(`${p.codigo} ${p.codigoBarras ?? ""} ${p.nombre} ${marcas.get(p.id) ?? ""}`);
  });
  return { productos, textos, exactos, caracteristicas };
}

export const LIMITE_RESULTADOS = 50;

// Todas las coincidencias, con los códigos exactos primero (los botones de características cuentan sobre todas).
export function coincidencias(indice: Indice, consulta: string): ProductoPos[] {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return [];
  const salida = candidatosExactos(indice, consulta);
  const vistos = new Set(salida);
  indice.productos.forEach((p, i) => {
    if (!vistos.has(p) && palabras.every((w) => indice.textos[i]!.includes(w))) salida.push(p);
  });
  return salida;
}

export const buscar = (
  indice: Indice,
  consulta: string,
  limite = LIMITE_RESULTADOS,
): ProductoPos[] => coincidencias(indice, consulta).slice(0, limite);

// ¿Cumple lo elegido? `salvo` deja una clave fuera: sus propios botones no se restan entre sí.
const cumple = (tiene: Caracteristicas | undefined, elegido: Caracteristicas, salvo?: Clave) =>
  CLAVES.every((c) => c === salvo || elegido[c] === undefined || tiene?.[c] === elegido[c]);

export const filtrarPorCaracteristicas = (
  productos: readonly ProductoPos[],
  caracteristicas: CaracteristicasPorProducto | undefined,
  seleccion: Caracteristicas,
): ProductoPos[] => productos.filter((p) => cumple(caracteristicas?.get(p.id), seleccion));

// Lo elegido vive mientras alguna coincidencia lo cumpla todo junto; si no, se suelta entero (no quedan resultados
// vacíos con dos claves que ya no se cruzan). Si sigue valiendo devuelve el mismo objeto.
export function seleccionVigente(
  productos: readonly ProductoPos[],
  caracteristicas: CaracteristicasPorProducto | undefined,
  seleccion: Caracteristicas,
): Caracteristicas {
  const vale =
    CLAVES.every((c) => seleccion[c] === undefined) ||
    productos.some((p) => cumple(caracteristicas?.get(p.id), seleccion));
  return vale ? seleccion : {};
}

export type GrupoCaracteristica = {
  clave: Clave;
  opciones: { valor: number; cantidad: number }[];
};

const MAX_GRUPOS = 2;
const COBERTURA_MINIMA = 0.2;

// Botones de filtro de una búsqueda. Como mucho 2 claves, las que más coincidencias cubren, con 2 o más valores y en al
// menos el 20 %; una clave elegida no se va (habría un filtro invisible). Cada contador aplica lo elegido en las otras.
export function gruposDeCaracteristicas(
  productos: readonly ProductoPos[],
  caracteristicas: CaracteristicasPorProducto | undefined,
  seleccion: Caracteristicas,
): GrupoCaracteristica[] {
  const elegida = (c: Clave) => seleccion[c] !== undefined;
  const claves = CLAVES.map((clave) => {
    const valores = new Set<number>();
    let cobertura = 0;
    for (const p of productos) {
      const v = caracteristicas?.get(p.id)?.[clave];
      if (v === undefined) continue;
      valores.add(v);
      cobertura++;
    }
    return { clave, valores, cobertura };
  })
    .filter(
      (g) =>
        elegida(g.clave) ||
        (g.valores.size >= 2 && g.cobertura >= productos.length * COBERTURA_MINIMA),
    )
    .sort(
      (a, b) => Number(elegida(b.clave)) - Number(elegida(a.clave)) || b.cobertura - a.cobertura,
    )
    .slice(0, MAX_GRUPOS)
    // Elegir no reordena los grupos: se muestran por cobertura.
    .sort((a, b) => b.cobertura - a.cobertura);

  return claves.map(({ clave }) => {
    const conteo = new Map<number, number>();
    for (const p of productos) {
      const tiene = caracteristicas?.get(p.id);
      const v = tiene?.[clave];
      if (v !== undefined && cumple(tiene, seleccion, clave))
        conteo.set(v, (conteo.get(v) ?? 0) + 1);
    }
    const opciones = [...conteo]
      .sort(([a], [b]) => a - b)
      .map(([valor, cantidad]) => ({ valor, cantidad }));
    return { clave, opciones };
  });
}

// Todos los productos cuyo código o código de barras es la consulta; primero los que coinciden por barras.
export function candidatosExactos(indice: Indice, consulta: string): ProductoPos[] {
  const q = normalizar(consulta);
  const porBarras = (p: ProductoPos) =>
    p.codigoBarras && normalizar(p.codigoBarras) === q ? 0 : 1;
  return (indice.exactos.get(q) ?? [])
    .map((i) => indice.productos[i]!)
    .sort((a, b) => porBarras(a) - porBarras(b));
}

// Lista con la que se vende por defecto: la tienda y el frial venden a contado; la lavandería, por orden, en normal o
// express (sus servicios no llevan precio de contado).
export const listaBase = (tipoNegocio: string): Lista =>
  tipoNegocio === "lavanderia" ? "normal" : "contado";
// Una línea de lista normal, express o crédito exige ese precio; cualquier otra, el de contado.
export const listaBaseDe = (lista: Lista): Lista =>
  lista === "normal" || lista === "express" || lista === "credito" ? lista : "contado";

export const vendible = (p: ProductoPos, lista: Lista = "contado") => p.precios[lista] !== null;

// Por qué un producto no se puede agregar a la venta (null = sí se puede). Los servicios solo se venden en
// lavandería: fuera de ella el servidor los rechaza con un mensaje genérico, así que ni se ofrecen.
export function motivoNoVendible(
  p: ProductoPos,
  tipoNegocio: string,
  lista: Lista = listaBase(tipoNegocio),
): string | null {
  if (p.tipo === "servicio" && tipoNegocio !== "lavanderia")
    return "Servicio: solo se vende en lavandería";
  // crear_orden rechaza lo que no es servicio.
  if (tipoNegocio === "lavanderia" && p.tipo !== "servicio")
    return "En lavandería solo se venden servicios";
  if (vendible(p, lista)) return null;
  return lista === "contado"
    ? "Sin precio de contado"
    : `Sin precio ${ETIQUETA_LISTA[lista].toLowerCase()}`;
}

// Stock local tras una venta propia: resta por producto en la ubicación del equipo y rehace `stockTotal` (suma de
// todas las ubicaciones). Devuelve los mismos objetos para los productos que no se vendieron.
export function descontarStock(
  productos: readonly ProductoPos[],
  ubicacionId: string,
  vendido: readonly { producto_id: string; cantidad: number }[],
): ProductoPos[] {
  const porProducto = new Map<string, number>();
  for (const v of vendido)
    porProducto.set(v.producto_id, (porProducto.get(v.producto_id) ?? 0) + aMilesimas(v.cantidad));
  return productos.map((p) => {
    const milesimas = porProducto.get(p.id);
    if (milesimas === undefined) return p;
    const stockPorUbicacion = {
      ...p.stockPorUbicacion,
      [ubicacionId]: (aMilesimas(p.stockPorUbicacion[ubicacionId] ?? 0) - milesimas) / 1000,
    };
    const total = Object.values(stockPorUbicacion).reduce((t, n) => t + aMilesimas(n), 0);
    return { ...p, stockPorUbicacion, stockTotal: total / 1000 };
  });
}
