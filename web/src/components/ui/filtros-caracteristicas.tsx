import {
  ETIQUETA_CARACTERISTICA,
  formatearCaracteristica,
  type Caracteristicas,
  type OpcionCaracteristica,
} from "@/lib/caracteristicas";
import { CampoFiltro } from "./barra-filtros";
import { Label } from "./label";
import { SelectNativo } from "./select-nativo";

export type FiltroCaracteristicas = {
  // Las de la categoría elegida; vacío sin categoría.
  opciones: readonly OpcionCaracteristica[];
  // Sin categoría y con características en el negocio: se explica cómo llegar a ellas.
  ayuda: boolean;
};

// Selects de características dentro del formulario GET de Productos e Inventario (sin JavaScript).
export function FiltrosCaracteristicas({
  opciones,
  ayuda,
  valores,
}: FiltroCaracteristicas & { valores: Caracteristicas }) {
  return (
    <>
      {opciones.map(({ clave, valores: posibles }) => (
        <CampoFiltro key={clave} className="sm:max-w-40">
          <Label htmlFor={`filtro-${clave}`}>{ETIQUETA_CARACTERISTICA[clave]}</Label>
          <SelectNativo id={`filtro-${clave}`} name={clave} defaultValue={valores[clave] ?? ""}>
            <option value="">Cualquiera</option>
            {posibles.map((v) => (
              <option key={v} value={v}>
                {formatearCaracteristica(clave, v)}
              </option>
            ))}
          </SelectNativo>
        </CampoFiltro>
      ))}
      {ayuda && (
        <p className="text-muted-foreground order-last w-full text-sm">
          Elige una categoría y pulsa Buscar para filtrar por pulgadas, litros y más.
        </p>
      )}
    </>
  );
}
