# Auditoría de ventas, caja, stock y kardex — Multitienda Lider (2026-12-17)

Plan: `docs/plan-auditoria-ventas.md`. Pedido del CTO: la encargada reportó que "las ventas no cuadran" (cierre de caja
y stock), con el cuaderno del 15/12 y un audio del 16/12. Datos del cliente y salidas crudas, fuera del repo:
`~/.cache/erp-recupera/auditoria-ventas/` (`informe-datos-prod.md`, `prod/`, `qa/informe-qa.md`, `qa/out/`).

## Veredicto

**No hay bug del sistema que pierda, duplique o mueva dinero o stock.** Los descuadres reportados se explican al
centavo por cómo se cerró la caja:

- 15/12: diferencia = − efectivo inicial (no se contó) + una venta en efectivo que no se cargó − los gastos del día, que
  no se registraron como gasto.
- 16/12: diferencia = − efectivo inicial, exactamente. Ese día el gasto sí se registró.

La pantalla de cierre contribuye: pide "el efectivo del cajón" sin decir que el inicial se cuenta, y el resultado no
desglosa el esperado. Se corrige en el PR `fix(caja)` de esta auditoría.

## Método

1. **Producción, solo lectura:** `supabase db query --linked` dentro de `begin transaction read only … rollback`
   (`transaction_read_only=on` comprobado). Sesiones, ventas, pagos, ítems, movimientos de caja y kardex del 14 al
   17/12, más invariantes sobre todo el historial del negocio.
2. **Código:** auditoría de Sonnet (`auditoria-codigo-sonnet.md`) y veredicto independiente de Opus
   (`veredicto-opus.md`) sobre `registrar_venta`, `anular_venta`, `devolver_venta`, `efectivo_esperado`,
   `total_qr_sesion`, `cerrar_caja`, `resumen_caja`, `reporte_caja`, `reporte_ventas`, el trigger de stock y el cliente
   (`domain.ts`, `carrito.ts`, `use-envio.ts`, cola).
3. **QA en local, contra las RPC reales:** 13 escenarios, cada uno en una transacción revertida, con el número esperado
   calculado a mano. Más las suites del repo.
4. Codex: **no verificado** (sin cuota hasta el 2027-01-03).

El clon local de producción del plan se descartó: producción dio 0 violaciones y el QA reproduce el caso real con el
mismo código, sin bajar datos personales a la máquina.

## Resultados

### Invariantes en producción (todas las fechas)

| Invariante | Violaciones |
|---|---|
| `stock` = Σ kardex por producto y ubicación | 0 |
| Cada ítem vendido tiene su movimiento `venta` con la misma cantidad | 0 |
| Venta anulada con su reverso de stock | 0 |
| Total = Σ líneas − descuento | 0 |
| Σ pagos = total (contado) | 0 |
| Esperado guardado al cierre = `efectivo_esperado` recalculado | 0 |
| Diferencia = contado − esperado | 0 |
| Venta fuera de la ventana de su sesión | 0 |
| Stock negativo | 1 (producto de práctica) |

### Suites y QA (local)

- pgTAP: 59 archivos, 2.608 pruebas, todas pasan. Vitest de ventas y caja: 228 pasan. `pnpm build`: pasa.
- E2E: 79 pasan, 1 falla, 8 no corrieron. La que falla (`reconciliacion.spec.ts:166`) espera un nombre de la semilla
  y la base local tenía la demo cargada. No se repitió con la semilla limpia: **no verificado**.
- **Caso real reproducido al centavo.** Con el procedimiento correcto (gastos registrados, la venta cargada y el
  inicial contado), la diferencia da 0.
- Descuento general en Bs y en %: 406 carritos aleatorios y de centavos comparados contra `domain.ts`, 0 diferencias.
- Decimales, idempotencia (mismo id = una venta; mismo id con otro contenido = `ERP_OPERACION_REPETIDA`), stock en 0 y
  negativo, concurrencia (2 conexiones, 40 ventas, stock = Σ kardex) y carrera de venta contra cierre: correctos.
- Reservas y crédito: correctos.

## Hallazgos

| # | Hallazgo | Tipo | Severidad | Decisión |
|---|---|---|---|---|
| H1 | El cierre no dice que el inicial se cuenta ni desglosa el esperado | UX | Alta (causó el reporte) | Arreglado en `fix(caja)` |
| H2 | Venta en efectivo y gastos del día sin registrar | Proceso | Alta | Capacitación: registrar todo antes de cerrar |
| H3 | El precio de lista cargado (costo + 25 %) queda muy por debajo del precio real del local, y el POS acepta un precio mayor sin aviso | Datos del cliente | Media | El cliente corrige los precios; no se bloquea en el POS |
| H4 | Ventas y sesiones de práctica en producción (C1-000001 a C1-000005, del 12/11 y el 01/12): mueven stock y figuran en los reportes | Datos | Media | Decide el CTO (limpieza por RPC o dejarlas) |
| H5 | Stock en dos ubicaciones (Tienda y Depósito); las ventas descuentan solo de Tienda | Por diseño | — | Al contar, separar estante y depósito; usar traslados |
| H6 | `reporte_caja` agrupa una sesión de varios días en el día de apertura, y en una fila con ventas tardías el inicial más las ventas no suman el esperado guardado | Reporte | Media | Pendiente. No afecta las cajas de un día de la tienda |
| H7 | `reporte_caja`: `ventas_efectivo` sale en bruto (las devoluciones en efectivo van en otra columna) y `ventas_qr` neto de devoluciones; el tablero "Cajas abiertas" suma los dos | Reporte | Baja | Pendiente: solo se nota con devoluciones |
| H8 | `resumen_caja.cantidad_ventas` cuenta las anuladas | Reporte | Baja | Sin efecto visible: ninguna pantalla lo muestra |
| H9 | Un gasto o una anulación que supere el efectivo esperado se rechaza en línea (`ERP_EFECTIVO_INSUFICIENTE`) | Por diseño | Baja | Se mantiene: no se puede sacar del cajón lo que no hay. Con inicial > 0 y gastos chicos no ocurre |
| H10 | La devolución reparte por el medio cobrado: lo pagado por QR vuelve por QR aunque se elija efectivo | Por diseño | — | La pantalla lo avisa antes y muestra el reparto al terminar |
| H11 | Monto inicial sin tope de cordura; un vendedor puede cerrar la caja de otro equipo; la hora del cliente no se acota | Robustez | Baja | Pendiente |
| H12 | Un QR rechazado deja la venta completada y el stock fuera, hasta que se resuelva | Por diseño | Baja | Se mantiene: la caja no lo cuenta y el POS lo avisa |

## Pendiente y no verificado

- No verificado: lado cliente de la cola offline (IndexedDB) en un navegador real, e2e con semilla limpia, permisos por
  rol (solo los cubre pgTAP), Codex.
- Para el CTO: H3 (precios, al cliente), H4 (qué hacer con las ventas de práctica) y si H6 a H8 entran en el próximo PR.
