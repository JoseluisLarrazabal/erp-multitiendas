"use client";

import { EstadoVacio } from "@/components/ui/estado-vacio";
import type { Catalogo } from "../schemas";
import type { Lista, ProductoPos } from "../domain";
import { BotonesCaracteristicas } from "./botones-caracteristicas";
import { CampoBusqueda, ListaResultados } from "./buscador";

// Búsqueda y resultados del catálogo (a la izquierda del carrito).
export function ZonaProductos({
  catalogo,
  busqueda,
  alCambiarBusqueda,
  alEnter,
  botones,
  campo,
  consulta,
  resultados,
  fotos,
  ubicacionId,
  tipoNegocio,
  lista,
  alAgregar,
}: {
  catalogo: Catalogo | null;
  busqueda: string;
  alCambiarBusqueda: (v: string) => void;
  alEnter: () => void;
  botones: React.ComponentProps<typeof BotonesCaracteristicas>;
  campo: React.RefObject<HTMLInputElement | null>;
  consulta: boolean;
  resultados: readonly ProductoPos[];
  fotos: Readonly<Record<string, string>>;
  ubicacionId: string;
  tipoNegocio: string;
  lista: Lista;
  alAgregar: (p: ProductoPos) => void;
}) {
  return (
    <section aria-label="Productos" className="flex min-w-0 flex-col gap-2">
      <CampoBusqueda
        valor={busqueda}
        alCambiar={alCambiarBusqueda}
        alEnter={alEnter}
        referencia={campo}
        modoConsulta={consulta}
      />
      {catalogo && catalogo.productos.length === 0 && (
        <EstadoVacio>
          Este negocio todavía no tiene productos con precio. Pide al encargado que los cargue en el
          panel.
        </EstadoVacio>
      )}
      {catalogo && catalogo.productos.length > 0 && busqueda.trim() === "" && (
        <p className="text-muted-foreground text-sm tabular-nums">
          {catalogo.productos.length} productos en el catálogo. Escanea o escribe para buscar.
        </p>
      )}
      {catalogo && <BotonesCaracteristicas {...botones} />}
      {catalogo && resultados.length > 0 && (
        <ListaResultados
          productos={resultados}
          fotos={fotos}
          ubicaciones={catalogo.ubicaciones}
          ubicacionId={ubicacionId}
          consulta={consulta}
          tipoNegocio={tipoNegocio}
          lista={lista}
          alAgregar={alAgregar}
        />
      )}
      {catalogo && busqueda.trim() !== "" && resultados.length === 0 && (
        <EstadoVacio>Sin resultados para &quot;{busqueda.trim()}&quot;.</EstadoVacio>
      )}
    </section>
  );
}
