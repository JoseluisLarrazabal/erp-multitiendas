// La URL firmada dura FOTO_TTL_S (firmarFotos): se vuelve a firmar a los 50 min, antes de que venza.
export const FOTO_TTL_S = 3600;
export const RENOVAR_FOTO_MS = 50 * 60 * 1000;

export type FotoFirmada = { url: string; en: number };

// Rutas únicas que aún no tienen URL o cuya URL ya es vieja.
export function rutasPorFirmar(
  rutas: readonly (string | undefined)[],
  firmadas: ReadonlyMap<string, FotoFirmada>,
  ahora: number,
): string[] {
  const salida = new Set<string>();
  for (const r of rutas) {
    const f = r ? firmadas.get(r) : undefined;
    if (r && (!f || ahora - f.en >= RENOVAR_FOTO_MS)) salida.add(r);
  }
  return [...salida];
}

// La URL firmada todavía no venció (si la renovación falló, se muestra el ícono en vez de una imagen rota).
export const fotoVigente = (f: FotoFirmada, ahora: number): boolean =>
  ahora - f.en < FOTO_TTL_S * 1000;
