"use client";

import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectorCliente, type ClienteElegido } from "@/modules/clientes";
import type { AccionCarrito, Permisos, ResumenCarrito } from "../carrito";
import { bs } from "../domain";
import type { FichaTexto } from "../orden";
import type { Parametros } from "@/modules/creditos";
import type { FormCredito, PlanVenta } from "../credito-venta";
import { CarritoLineas } from "./carrito";
import { ClienteEscrito, FichaOrden } from "./ficha-orden";
import { FormCreditoVenta } from "./form-credito-venta";

// Panel lateral de la venta: cliente, líneas, descuento de la venta, total y cobrar.
export function PanelVenta({
  consulta,
  resumen,
  fotos,
  cantidadLineas,
  permisos,
  negocioId,
  ubicacionId,
  clienteObligatorio,
  cliente,
  alCambiarCliente,
  despachar,
  bloqueado,
  descuento,
  motivoBloqueo,
  puedeCobrar,
  abrirCobro,
  tituloRef,
  orden,
  sinRed,
  reserva,
  credito,
}: {
  consulta: boolean;
  resumen: ResumenCarrito;
  fotos: Readonly<Record<string, string>>;
  cantidadLineas: number;
  permisos: Permisos;
  negocioId: string;
  ubicacionId: string;
  clienteObligatorio: boolean;
  cliente: ClienteElegido | null;
  alCambiarCliente: (c: ClienteElegido | null) => void;
  despachar: (a: AccionCarrito) => void;
  bloqueado: boolean;
  descuento: {
    modo: "bs" | "pct";
    bsTexto: string;
    pctTexto: string;
    alCambiarModo: (m: "bs" | "pct") => void;
    alCambiarTexto: (texto: string) => void;
  };
  motivoBloqueo: string | null;
  puedeCobrar: boolean;
  abrirCobro: () => void;
  tituloRef: React.RefObject<HTMLHeadingElement | null>;
  // Lavandería: ficha de la orden. null en tienda y frial.
  orden: {
    ficha: FichaTexto;
    alCambiarFicha: (f: FichaTexto) => void;
    express: boolean;
    alCambiarExpress: (v: boolean) => void;
  } | null;
  sinRed: boolean;
  // Venta que completa una reserva: cliente y carrito fijos, sin descuento.
  reserva: { cliente: string; anticipo: number; alQuitar: () => void } | null;
  // Venta a crédito (RF-CRE): null si el usuario no puede (sin gestionar_credito, lavandería o reserva en curso).
  credito: {
    form: FormCredito;
    alCambiar: (cambios: Partial<FormCredito>) => void;
    alAlternar: (activo: boolean) => void;
    parametros: Parametros | null;
    plan: PlanVenta | null;
    // Fallo al calcular el plan (conexión): botón para volver a pedirlo.
    alReintentar: (() => void) | null;
  } | null;
}) {
  const totales = resumen.totales;
  const hayLineas = cantidadLineas > 0;
  const puedeBajar = permisos.puedeDescontar && permisos.tope > 0;
  const hayCampoDescuento = hayLineas && puedeBajar && !reserva;
  // Error del descuento general: junto a su campo (y no repetido junto al Total, para que se anuncie una sola vez).
  const errorEnCampo =
    hayCampoDescuento && resumen.errorDescuento && motivoBloqueo === resumen.error
      ? resumen.error
      : null;
  const descuentoGeneral = totales ? totales.sumaLineas - totales.total : 0;
  return (
    <aside
      aria-label="Venta"
      className={`bg-card shadow-card flex min-w-0 flex-col gap-3 rounded-xl border p-4 lg:sticky lg:top-3 lg:max-h-[calc(100dvh-1.5rem)] lg:self-start lg:overflow-y-auto ${consulta ? "max-lg:hidden" : ""}`}
    >
      <h2
        ref={tituloRef}
        tabIndex={-1}
        className="flex items-center gap-2 text-base font-semibold outline-none"
      >
        <ShoppingCart className="size-4" aria-hidden /> Venta actual
        <span className="text-muted-foreground text-sm font-normal tabular-nums">
          ({cantidadLineas} {cantidadLineas === 1 ? "línea" : "líneas"})
        </span>
      </h2>
      {reserva && (
        <div className="bg-muted flex flex-col gap-2 rounded-lg p-3 text-sm">
          <p>
            Completando la reserva de <span className="font-medium">{reserva.cliente}</span>.
            Anticipo recibido: <span className="tabular-nums">{bs(reserva.anticipo)}</span>.
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-11 self-start"
            onClick={reserva.alQuitar}
          >
            Descartar reserva
          </Button>
        </div>
      )}
      {reserva ? null : orden && sinRed && !cliente ? (
        <ClienteEscrito
          ficha={orden.ficha}
          alCambiar={orden.alCambiarFicha}
          bloqueado={bloqueado}
        />
      ) : (
        <SelectorCliente
          negocioId={negocioId}
          obligatorio={clienteObligatorio}
          valor={cliente}
          alCambiar={alCambiarCliente}
        />
      )}
      {orden && (
        <FichaOrden
          ficha={orden.ficha}
          alCambiar={orden.alCambiarFicha}
          express={orden.express}
          alCambiarExpress={orden.alCambiarExpress}
          bloqueado={bloqueado}
        />
      )}
      <CarritoLineas
        lineas={resumen.lineas}
        fotos={fotos}
        permisos={permisos}
        ubicacionId={ubicacionId}
        despachar={despachar}
        bloqueado={bloqueado}
        descuentoGeneral={resumen.error ? 0 : descuentoGeneral}
        listaFija={orden !== null || !!credito?.form.activo}
      />
      {credito && (
        <FormCreditoVenta
          form={credito.form}
          alCambiar={credito.alCambiar}
          alAlternar={credito.alAlternar}
          parametros={credito.parametros}
          plan={credito.plan}
          alReintentar={credito.alReintentar}
          bloqueado={bloqueado}
          sinRed={sinRed}
          hayLineas={hayLineas}
        />
      )}
      {hayLineas && !permisos.puedeDescontar && (
        <p className="text-muted-foreground text-sm">
          Sin permiso de descuento: para bajar precios o descontar, pide a un encargado que venda
          desde su sesión.
        </p>
      )}
      {hayLineas && permisos.puedeDescontar && permisos.tope === 0 && (
        <p className="text-muted-foreground text-sm">
          Los descuentos están desactivados (tope 0 %). Un encargado puede configurarlo.
        </p>
      )}
      {hayCampoDescuento && (
        <fieldset className="flex flex-col gap-2 text-[15px]">
          <legend className="font-medium">Descuento general (toda la venta)</legend>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Unidad del descuento" className="flex rounded-lg border">
              {(["bs", "pct"] as const).map((m) => (
                <Button
                  key={m}
                  type="button"
                  variant={descuento.modo === m ? "default" : "ghost"}
                  className="h-11 min-w-11 rounded-none first:rounded-l-lg last:rounded-r-lg"
                  aria-pressed={descuento.modo === m}
                  disabled={bloqueado}
                  onClick={() => descuento.alCambiarModo(m)}
                >
                  {m === "bs" ? "Bs" : "%"}
                </Button>
              ))}
            </div>
            <Input
              aria-label={`Descuento general (${descuento.modo === "bs" ? "Bs" : "%"})`}
              inputMode="decimal"
              placeholder={descuento.modo === "bs" ? "0,00" : "0"}
              className="cifra h-11 min-w-0 flex-1 text-right"
              value={descuento.modo === "bs" ? descuento.bsTexto : descuento.pctTexto}
              disabled={bloqueado}
              aria-invalid={errorEnCampo ? true : undefined}
              aria-describedby={errorEnCampo ? "error-descuento" : undefined}
              onChange={(e) => descuento.alCambiarTexto(e.target.value)}
            />
          </div>
          {!errorEnCampo && (
            <p className="text-muted-foreground text-sm">
              {cantidadLineas === 1
                ? "Se aplica al producto de la venta."
                : `Se reparte entre los ${cantidadLineas} productos según su importe.`}{" "}
              Tope: {permisos.tope} %.
            </p>
          )}
          {/* Siempre montado: un role=status que aparece junto con su texto puede no anunciarse. Reemplaza a la ayuda. */}
          <p
            id="error-descuento"
            role="status"
            className="text-destructive text-[15px] font-medium empty:hidden"
          >
            {errorEnCampo}
          </p>
        </fieldset>
      )}
      <div className="border-foreground/80 border-t-2 pt-3">
        {totales && totales.subtotal !== totales.total && (
          <p className="text-muted-foreground flex justify-between text-sm">
            <span>Subtotal</span>
            <span className="cifra">{bs(totales.subtotal)}</span>
          </p>
        )}
        {totales && totales.subtotal > totales.sumaLineas && (
          <p className="text-muted-foreground flex justify-between text-sm">
            <span>Descuentos por producto</span>
            <span className="cifra">−{bs(totales.subtotal - totales.sumaLineas)}</span>
          </p>
        )}
        {descuentoGeneral > 0 && (
          <p className="text-muted-foreground flex justify-between text-sm">
            <span>Descuento general</span>
            <span className="cifra">−{bs(descuentoGeneral)}</span>
          </p>
        )}
        <p className="flex items-baseline justify-between">
          <span className="text-base font-semibold">Total</span>
          {/* Solo el total de escritorio es región viva: la barra móvil repite el valor y se anunciaría dos veces. */}
          <span
            className="cifra text-3xl lg:text-4xl"
            data-testid="total"
            aria-live="polite"
            aria-atomic="true"
          >
            {bs(totales?.total ?? 0)}
          </span>
        </p>
      </div>
      <p role="status" className="text-destructive text-[15px] font-medium empty:hidden">
        {errorEnCampo ? null : motivoBloqueo}
      </p>
      <Button
        type="button"
        size="xl"
        className="max-lg:hidden"
        disabled={!puedeCobrar}
        onClick={abrirCobro}
      >
        Cobrar{" "}
        <kbd className="border-primary-foreground/50 ml-1 rounded border px-1.5 text-xs">F2</kbd>
      </Button>
    </aside>
  );
}
