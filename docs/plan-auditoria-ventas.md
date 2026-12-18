# Plan: auditoría de ventas, caja, stock y kardex — Multitienda Lider

Aprobado por el CTO el 2026-12-17. Estado: **culminado el 2026-12-17** (informe en `docs/auditoria-ventas-2026-12.md`, arreglo #136).

## Estado y decisiones durante la ejecución (2026-12-17)

- **Acceso a producción:** no por `~/.pgpass`: el CTO hizo `supabase login` con la cuenta dueña del proyecto, y las
  consultas van por `supabase db query --linked` dentro de `begin transaction read only … rollback`
  (`transaction_read_only=on` comprobado). No queda ninguna clave en disco.
- **Caso del 15/12 resuelto con datos: sin bug del sistema.** El faltante es exactamente: el efectivo inicial no se contó,
  una venta en efectivo no se cargó y los gastos del día no se registraron. El 16/12 el faltante es exactamente el
  inicial. Detalle con datos del cliente: `~/.cache/erp-recupera/auditoria-ventas/informe-datos-prod.md`.
- **Invariantes en producción, todas las fechas:** 0 violaciones en stock vs kardex, movimientos por venta, reversos,
  totales, pagos y esperado de caja. Un solo stock negativo, de un producto de práctica.
- **Clon local (paso 4): hecho el 2026-12-17.** Primero se había descartado, y se hizo porque el plan aprobado lo
  pedía. Producción y repo tienen las mismas 51 migraciones; el clon coincide con producción en conteos y sumas de 13
  tablas. Sobre el clon corrieron `invariantes.sql` (los tres negocios), `caso.sql` (14 al 17/12), las funciones de
  reporte con la sesión del dueño y los 13 escenarios de QA, sin diferencias con lo leído en producción ni con la
  corrida sobre la semilla. El dump se borró y la base local volvió a la demo.
- **Arreglo decidido (UX, no dinero):** el cierre dice que se cuenta también el inicial y que los gastos se registran
  antes de cerrar, y el resultado desglosa el esperado (inicial + ventas y movimientos en efectivo).
- **Hallazgos aparte para el CTO:** el precio de lista cargado (costo + 25 %) queda muy por debajo de lo que se cobra en
  el local, y el POS acepta un precio mayor sin avisar. Hay ventas y sesiones de práctica en producción (C1-000001 a
  C1-000005, 12/11 y 01/12) que mueven stock y figuran en los reportes.
- Codex: no verificado (sin cuota hasta el 2027-01-03).

## Context

La encargada de Multitienda Lider reporta que "las ventas no cuadran": seguro en **cierre de caja** y **stock/inventario**;
el CTO pide revisar todo (también reporte vs caja y total de cada venta), QA de edge cases y cero complacencia.
Sin caso concreto (ni número de venta ni fecha). Objetivo: separar **bugs del sistema** de **datos de origen** (stock
inicial nunca contado: 31 diferencias de la planilla pendientes de conteo físico, #130 docena→unidad) y de **reglas
por diseño** (caja "Hoy" cuenta por día de apertura; ventas tardías offline), con evidencia SQL por cada hallazgo.

Caso concreto (evidencia de la encargada, fuera del repo en `~/.cache/erp-recupera/auditoria-ventas/evidencia/`):
- Foto 2026-12-16 13:58: cuaderno a mano del martes 15/12/2026 con 7 ventas (5 en efectivo, 2 por QR), gastos del
  día y el efectivo neto esperado. El detalle (productos y montos) queda fuera del repo, en la carpeta de evidencia.
- Audio WhatsApp 2026-12-16 14:01 (99 s): sin transcribir todavía.
- Ventana a auditar: **14, 15, 16 y 17/12** (hoy y ayer de la encargada al mandar el audio, más hoy del CTO), con foco en el 15.
- Primeras hipótesis a descartar con datos: gastos no cargados como egreso de caja (−50); alguna de las 7 ventas no
  registrada, registrada dos veces o con monto/pago distinto (QR vs efectivo); monto inicial de caja; caja abierta de
  varios días mezclando el 15 con otros días; ventas tardías.

Decisiones del CTO (2026-12-17, esta sesión):
- Producción: **solo SELECT**, con la contraseña en `~/.pgpass` (nunca en chat ni comandos).
- QA con escrituras: **clon local de producción** (dump → Supabase local). El CTO pidió primero escribir en prod y
  borrar por SQL; se discrepó (triggers append-only, costo promedio incremental, caja real del día, numeración C1) y
  eligió el clon.
- El MCP de Supabase apunta a otro proyecto (`mrhw…`), no a producción (`yfdhiuaeinfkvcegeqfy`): no usarlo.

## Mapa del flujo (inventario Haiku, por confirmar en la auditoría)

- `registrar_venta` vigente: `supabase/migrations/20261108160000_credito.sql:656`. Toma `precio_unitario`/`descuento`
  del payload, valida contra lista y piso (`:942-976`), chequea `suma − desc = total` (`:1015`), reparte descuento
  general por `producto_id` (`:1066`). Idempotencia: `ventas.id` + `on conflict do nothing` + huella md5 (`:680`, `:1047`).
- `anular_venta` `:1135`, `devolver_venta` `:1221`, `efectivo_esperado` `:618`, `total_qr_sesion` `:639` (mismo archivo).
- `cerrar_caja`: `20261101190100_rpc_ventas.sql:191`. `resumen_caja`/`reporte_caja`: `20261110130000_cierre_caja_tardias.sql`.
  `reporte_ventas`: `20261102140000_reportes.sql:23`. `reporte_stock`: `20261110130300_arrastres_pr2.sql:4`.
- Stock: tabla `stock` incremental por trigger `aplicar_movimiento_a_stock` (`20261101140000_kardex.sql:134`).
  Chequeos ya existentes a reutilizar: `stock_inconsistente` (`20261101140200_lecturas_inventario.sql:74`),
  `reconciliacion_ventas`, `reconciliacion_caja`.
- Cliente: `web/src/modules/ventas/domain.ts:52-92` (`calcularTotales`, reparto), `carrito.ts:177-252`,
  `use-envio.ts:180` y `:353` (**dos** `crypto.randomUUID()` → sospecha de venta duplicada con id distinto),
  `cola-ventas.ts:76-80`.
- #130: `scripts/importacion/src/unidades.ts` (usa `ajustar_inventario`, `guardar_precios`, `fijar_costos`).
- No hay test que cruce venta + kardex + caja en conjunto.

## Pasos

### 0. Arranque (chairman)
- Guardar este plan en `docs/plan-auditoria-ventas.md` + puntero en `docs/handoff.md` (regla 8), rama `docs/auditoria-ventas`.
- CTO agrega a `~/.pgpass` (chmod 600):
  `aws-1-sa-east-1.pooler.supabase.com:5432:postgres:postgres.yfdhiuaeinfkvcegeqfy:<clave>`.
- Toda consulta a prod: `PGOPTIONS='-c default_transaction_read_only=on' psql "<pooler-url sin clave>"`.
- Trabajo y resultados (traen datos del cliente) en `~/.cache/erp-recupera/auditoria-ventas/`, nunca en el repo.
- **Datos del cliente fuera del repo público:** mover `docs/para corregir/` (foto y audio, hoy sin versionar) a
  `~/.cache/erp-recupera/auditoria-ventas/evidencia/`. Si el CTO quiere que quede ahí, agregarlo a `.git/info/exclude`.
- Transcribir el audio **en local** (sin subirlo a ningún servicio): `faster-whisper` en un venv del scratchpad, modelo
  `small`, idioma `es`. Texto a `evidencia/audio.txt`; lo que diga se suma al caso concreto antes del paso 2.

### 1b. Caso del 15/12 primero (chairman, SELECT)
- Ventas de Multitienda Lider del 14 al 17/12 (hora `America/La_Paz`): número, hora, ítems, total, pagos por medio,
  estado, sesión de caja, `creada_en_cliente` vs `created_at`.
- Cruce 1 a 1 con las 7 líneas del cuaderno: faltantes, sobrantes, montos o medio de pago distintos.
- Sesiones de caja que tocan esos días: inicial, movimientos (¿están los 50 de gastos?), esperado, contado,
  diferencia, revisiones; `resumen_caja` y "Reportes → Caja" de esas fechas.
- Stock y kardex de los 7 productos: movimiento `venta` por cada venta, stock antes/después, negativos.
- Resultado al CTO con la cuenta exacta (cuaderno vs sistema) antes de seguir con la auditoría general.

### 1. Deriva código ↔ producción (chairman, SELECT)
- `supabase_migrations.schema_migrations` de prod vs `supabase/migrations/` de `main`.
- Commit desplegado en Vercel vs `main` (MCP Vercel, solo lectura).
- `errores_app` de los últimos 30 días agrupado por código.

### 2. Auditoría de datos en producción (Sonnet escribe las consultas; chairman revisa y corre)
Script `invariantes.sql` solo lectura, data-agnóstico (sin datos del cliente: candidato a entrar al repo después).
Por negocio Multitienda Lider, cada invariante devuelve las filas que lo violan:
1. `stock` = Σ kardex por producto/ubicación (`stock_inconsistente`); productos con stock negativo.
2. Venta completada: Σ(cant × precio − desc línea) − desc general = total; Σ pagos (+ crédito) = total; cada ítem
   tiene su movimiento `venta` con −cantidad; costo de venta registrado.
3. Anulada: tiene su movimiento de reverso por cada ítem; no queda pago contando en caja.
4. Devolución: cantidad ≤ vendida − devuelta; movimiento de entrada; monto ≤ pagado; efectivo devuelto descontado en caja.
5. Caja: por cada sesión, esperado recalculado desde tablas crudas (inicial + efectivo ventas − devoluciones ±
   movimientos + reservas + cuotas) vs `efectivo_esperado`/lo guardado al cierre; ventas con `caja_sesion_id` cerrada
   creadas después del cierre (tardías); ventas fuera de la ventana de su sesión; QR igual.
6. Duplicados: misma sesión/dispositivo, mismos ítems y total dentro de 2 min con id distinto.
7. Reportes: `reporte_ventas`/`reporte_caja` vs Σ crudas por día con corte en `America/La_Paz`.
8. Productos de #130 (docena→unidad): ventas antes/después del ajuste, precio cobrado vs precio vigente, ventas
   offline creadas antes y enviadas después.
9. Reservas y créditos: stock reservado liberado al vender/cancelar; cuotas en efectivo dentro de la caja correcta.
10. Línea de tiempo de las cajas de Multitienda Lider: inicial, esperado, contado, diferencia, revisiones.
Salida: tabla por invariante (conteo + ejemplos), clasificada en bug / dato de origen / por diseño.

### 3. Auditoría de código (en paralelo con 2)
- Sonnet: lectura completa de las funciones del mapa + cliente (`domain.ts`, `carrito.ts`, `use-envio.ts`,
  `cola-ventas.ts`, `lecturas-panel.ts`), buscando: redondeo (descuento general, %, decimales de kg), doble envío,
  tardías, devoluciones con descuento prorrateado, zona horaria, signos del kardex, concurrencia (dos cajas, mismo producto).
- Opus (contexto limpio, sin diff): review de dinero sobre lo mismo, veredicto escrito.
- `/codex-debug diagnose` con el síntoma (regla 13); si no hay cuota, se anota "Codex: no verificado".
- Hipótesis cruzadas con los datos del paso 2 antes de contarlas como hallazgo.

### 4. Clon local de producción (Sonnet bajo `flock`, chairman verifica)
- Usar `pg_dump` de versión igual al servidor de prod (el local es 16: verificar `server_version` primero; si no
  coincide, el de la CLI de Supabase o del contenedor de la base local).
- `supabase db reset --local --no-seed` (borra la demo: se restaura con `~/.cache/erp-recupera/demo/preparar.sh`),
  restaurar datos con `session_replication_role = replica` para que el trigger de stock no sume dos veces.
- Comprobar clon: conteos por tabla y `invariantes.sql` dan lo mismo que en prod.
- Cuentas QA solo en local (contraseñas puestas por SQL local), dispositivo y caja de QA.

### 5. QA de edge cases en el clon (Sonnet escribe y corre; chairman revisa)
Por RPC (SQL con rol y claims) y por UI (Playwright, para cálculos del cliente). Tras cada caso, `invariantes.sql` en cero
y esperado de caja = contado simulado:
- Venta simple efectivo / QR / mixto con vuelto; cantidades decimales (kg).
- Descuento por línea, general en Bs y en %, con montos que obligan a repartir centavos (3 líneas, 0,01); tope.
- Doble clic en "Cobrar", reintento con red cortada, cola offline enviada tras cerrar la caja (tardía).
- Anulación en la misma sesión y tras el cierre; devolución parcial y total, con y sin descuento general.
- Venta a crédito, cuota en efectivo, reverso de cuota; reserva → venta, reserva cancelada.
- Producto en stock 0 / negativo; producto convertido de docena a unidad (con payload viejo de docena en la cola).
- Dos dispositivos vendiendo el mismo producto a la vez; cambio de precio con carrito abierto.
- Cierre con ingresos/egresos de caja; reporte "Hoy" con caja abierta varios días.

### 6. Informe y arreglos
- `docs/auditoria-ventas-2026-12.md` (sin datos del cliente): cada hallazgo con severidad, evidencia (consulta + conteo),
  causa, si afectó datos reales y cuánto (Bs, unidades), y propuesta. Lo de datos de origen va como acción del cliente
  (conteo físico) o ajuste vía `ajustar_inventario`, nunca editando kardex.
- Se presenta al CTO antes de arreglar. Cada bug confirmado: PR `fix:` propio (Sonnet), con test que falle antes y pase
  después (pgTAP o e2e), gates regla 2 (sensible: dinero → `/security-review` + Opus + `/codex-debug verify-fix`).
- Corrección de datos reales en prod: solo con OK del CTO por escrito, por RPC (ajustes/reversos), documentada (regla 14).
- `invariantes.sql` pasa al repo (`scripts/auditoria/`) si resultó útil, para correrlo en cada sesión.

## Trampas
- Falta de stock físico ≠ bug: el stock inicial (2.633 cargadas vs 2.697 en planilla) nunca se contó.
- "Hoy" en Reportes → Caja cuenta por día de apertura (por diseño, manual §11).
- Haiku no audita: un "no encontré nada" de Haiku no cuenta.
- La base local y el puerto 3000 son únicos: un solo verificador, todo bajo `flock`.
- Nada de datos del cliente en el repo ni en el informe (revisar antes de cada push; repo público).

## Verificación
- Cada hallazgo reproducido en el clon o probado con consulta en prod; los "no hallazgos" con la consulta que lo respalda.
- Clon = prod en conteos e invariantes antes de empezar QA.
- Lista de edge cases con resultado (pasa / falla con evidencia); lo no probado, escrito como no verificado.
- Handoff actualizado al cerrar (regla 5).
