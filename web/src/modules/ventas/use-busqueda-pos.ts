"use client";

import { useMemo, useState } from "react";
import type { Caracteristicas, Clave } from "@/lib/caracteristicas";
import {
  coincidencias,
  filtrarPorCaracteristicas,
  gruposDeCaracteristicas,
  LIMITE_RESULTADOS,
  seleccionVigente,
  type Indice,
} from "./domain";

// Búsqueda del POS: texto, botones de características y resultados.
export function useBusquedaPos(indice: Indice | null) {
  const [busqueda, setBusqueda] = useState("");
  const [seleccion, setSeleccion] = useState<Caracteristicas>({});
  const todas = useMemo(() => (indice ? coincidencias(indice, busqueda) : []), [indice, busqueda]);
  // Lo elegido vive mientras lo cumpla alguna coincidencia (con la búsqueda vacía no hay ninguna). Se ajusta durante el
  // render para que ningún render filtre con una elección vieja.
  const vigente = seleccionVigente(todas, indice?.caracteristicas, seleccion);
  if (vigente !== seleccion) setSeleccion(vigente);

  const resultados = useMemo(
    () =>
      filtrarPorCaracteristicas(todas, indice?.caracteristicas, vigente).slice(
        0,
        LIMITE_RESULTADOS,
      ),
    [todas, indice, vigente],
  );
  const grupos = useMemo(
    () => gruposDeCaracteristicas(todas, indice?.caracteristicas, vigente),
    [todas, indice, vigente],
  );
  // Un solo valor por clave; tocar el activo lo quita.
  const alternar = (clave: Clave, valor: number) =>
    setSeleccion(({ [clave]: anterior, ...resto }) =>
      anterior === valor ? resto : { ...resto, [clave]: valor },
    );

  return { busqueda, setBusqueda, resultados, grupos, seleccion: vigente, alternar };
}
