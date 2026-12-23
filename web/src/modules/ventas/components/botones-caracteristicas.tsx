"use client";

import { Button } from "@/components/ui/button";
import {
  ETIQUETA_CARACTERISTICA,
  formatearCaracteristica,
  type Caracteristicas,
  type Clave,
} from "@/lib/caracteristicas";
import type { GrupoCaracteristica } from "../domain";

// Filtros de un toque encima de los resultados: `32" (12)  43" (9)`.
export function BotonesCaracteristicas({
  grupos,
  seleccion,
  alAlternar,
}: {
  grupos: readonly GrupoCaracteristica[];
  seleccion: Caracteristicas;
  alAlternar: (clave: Clave, valor: number) => void;
}) {
  return grupos.map(({ clave, opciones }) => (
    <div
      key={clave}
      role="group"
      aria-label={`Filtrar por ${ETIQUETA_CARACTERISTICA[clave].toLowerCase()}`}
      className="flex flex-wrap gap-2"
    >
      {opciones.map(({ valor, cantidad }) => {
        const activa = seleccion[clave] === valor;
        return (
          <Button
            key={valor}
            type="button"
            variant={activa ? "default" : "outline"}
            className="h-11 min-w-11 tabular-nums"
            aria-pressed={activa}
            // Con ratón el foco se queda en la búsqueda, donde escribe el lector; con teclado, en el botón.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => alAlternar(clave, valor)}
          >
            {formatearCaracteristica(clave, valor)} ({cantidad})
          </Button>
        );
      })}
    </div>
  ));
}
