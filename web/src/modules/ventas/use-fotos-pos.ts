"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSinRed } from "@/lib/offline/red";
import { createClient } from "@/lib/supabase/browser";
import { fotoVigente, rutasPorFirmar, type FotoFirmada } from "./fotos-pos";
import { firmarFotos } from "./queries";

const ESPERA_MS = 250;
const REVISAR_MS = 5 * 60 * 1000;

// URL firmada por producto, solo de los `ids` en pantalla (resultados y carrito). Firma en un lote y con espera para no
// pedir por cada tecla; sin red devuelve vacío (queda el ícono).
export function useFotosPos(
  rutas: ReadonlyMap<string, string>,
  ids: readonly string[],
): Record<string, string> {
  const sinRed = useSinRed();
  const [firmadas, setFirmadas] = useState<ReadonlyMap<string, FotoFirmada>>(new Map());
  const ultimas = useRef(firmadas);
  // Hace que una foto vieja se renueve aunque la pantalla no cambie.
  const [pulso, setPulso] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setPulso(Date.now()), REVISAR_MS);
    return () => clearInterval(t);
  }, []);

  const clave = useMemo(() => ids.map((id) => rutas.get(id) ?? "").join("|"), [ids, rutas]);
  useEffect(() => {
    if (sinRed) return;
    const t = setTimeout(async () => {
      const faltan = rutasPorFirmar(clave.split("|"), ultimas.current, Date.now());
      if (faltan.length === 0) return;
      let urls: Map<string, string>;
      try {
        urls = await firmarFotos(createClient(), faltan);
      } catch {
        return; // sin red o fallo de Storage: queda el ícono y se reintenta en el próximo pulso
      }
      const en = Date.now();
      const nuevas = new Map(ultimas.current);
      for (const [ruta, url] of urls) nuevas.set(ruta, { url, en });
      ultimas.current = nuevas;
      setFirmadas(nuevas);
    }, ESPERA_MS);
    return () => clearTimeout(t);
  }, [clave, sinRed, pulso]);

  return useMemo(() => {
    const salida: Record<string, string> = {};
    if (sinRed) return salida;
    for (const id of ids) {
      const ruta = rutas.get(id);
      const f = ruta ? firmadas.get(ruta) : undefined;
      if (f && fotoVigente(f, pulso)) salida[id] = f.url;
    }
    return salida;
  }, [ids, rutas, firmadas, sinRed, pulso]);
}
