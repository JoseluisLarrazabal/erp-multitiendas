# Plan: segunda carga de la planilla Lider (2026-12-10)

Los códigos, precios y nombres concretos son datos del cliente y viven fuera del repo:
- `~/.cache/erp-recupera/precios-2026-12-10/plan-con-detalle.md`: el detalle de este plan.
- `analisis.md`: el análisis de la planilla.
- `seco-lider.json`: el seco del importador.
- `lider.xlsx`: la planilla bajada.

## Contexto
El CTO pidió el 2026-12-10 revisar la planilla de carga y cargar lo nuevo: artículos, precios y campos. La planilla se bajó sin login. Lo que cambió desde la carga del 01/12:

- **120 artículos nuevos.** El cliente reinició la numeración, así que traen códigos que ya pertenecen a otros productos, y el importador los rechaza por código repetido. Todos tienen foto.
- **19 precios nuevos**, en productos que estaban sin precio.
- **18 productos pasan de "docena" a "unidad":** cambian el nombre, el stock pasa a unidades y el precio a precio por unidad.
  - Hay 2 casos más que cambian el nombre pero conservan el stock y el precio. El dato es inconsistente.
  - 1 producto baja de precio sin otro cambio.
- **Columnas:** no hay nuevas. Lavandería y frial solo tienen las filas de ejemplo.

## Decisiones del CTO (2026-12-10)
1. Los 120 nuevos se cargan con códigos correlativos a partir del primer código libre (598), en orden de fila. El cliente recibe el mapa para corregir su planilla.
2. Los cambios de docena a unidad y la baja de precio se aplican ya, sin esperar la confirmación del cliente.
3. Los 19 precios nuevos se cargan ya.

**Decisión del chairman, avisada al CTO:** los 2 casos inconsistentes quedan fuera y van a la lista para el cliente.

## Pasos

### PR `feat(importacion)` (rama `feat/importacion-recodificar`, worktree `../erp-wt-carga`)
1. **`main.ts` y `precios.ts`: opciones `--filas <desde>-<hasta>` y `--codigo-desde <n>`.**
   - Solo se trabaja el rango indicado; la conciliación cuenta solo ese rango.
   - El recodificado se hace en orden de fila y antes de las reglas.
   - El reporte trae el mapa fila → código original → código nuevo.
   - Las fotos del rango se asocian al código nuevo.
   - **Guarda:** un código del rango que ya existe en la base con otro nombre aborta la corrida antes de escribir nada, fotos incluidas.
   - Esto evita reimportar la planilla completa, que sumaría stock a los productos cargados sin `inicial` (#124).
2. **`unidades.ts` (`pnpm unidades`):** usa la sesión del dueño y las RPC del panel: `guardar_producto`, `guardar_precios` (siempre en BOB), `fijar_costos` y `ajustar_inventario`. Recibe una lista explícita de códigos.
   - El stock nuevo es el stock de la base ×12 por ubicación, leído justo antes de cada ajuste. El `stock_minimo` también se multiplica por 12.
   - **Se bloquea y se reporta el producto que tenga cualquiera de estas condiciones:**
     - reservas activas;
     - otras listas de precio cargadas (crédito, mayorista o mínimo);
     - costo o precio vacío en la planilla;
     - un nombre que cambia sin pasar de docena.
   - Un reintento después de un fallo parcial detecta el ajuste ya aplicado por su id de operación estable y no lo repite.
   - Un error en un producto se reporta y la corrida sigue con el siguiente. El exit es distinto de 0.
   - Se corre con las cajas cerradas y sin ventas offline pendientes.
3. **Tests:** vitest más la integración local (`pnpm test:integracion`).
4. **Gates:** riesgo sensible. Van `/code-review`, `/ponytail-review`, `/security-review` y la revisión de un subagente Opus. El merge necesita la confirmación del CTO.

### Corridas contra producción (las corre el CTO con `!`; Claude prepara `correr.sh` y lee los reportes)
1. **Precios de los 19:** `precios-seco`, después `precios-escribir` y la verificación.
2. **Los 120 nuevos:**
   - Primero `precios.ts` en seco con el recorte. Tiene que dar 120 "sin producto en base" y 0 de nombre distinto.
   - Después el importador en seco y en real con la service_role.
   - Al final sus precios.
3. **Unidades:**
   - Primero en seco. El script exige 0 bloqueados y la cantidad esperada de productos que pasan de docena.
   - Después `--escribir`.
4. **Verificación en producción con Playwright:** un producto nuevo con foto y precio, un producto convertido a unidad (nombre, stock ×12 y precio) y el producto con la baja de precio.

## Cómo revertir
- **Productos nuevos:** se desactivan desde el panel. El kardex es append-only.
- **Precios:** `guardar_precios` con el valor previo que guarda el reporte.
- **Costos:** otro `fijar_costos`.
- **Stock:** un ajuste inverso.
- **Nombres:** se editan desde la ficha del producto.

## No verificado
- La integración con un producto con reservas: solo está la prueba unitaria.
- Que los nombres de los 18 en producción contengan "docena". Lo dice el seco.
- La integración `precios.test.ts` falló una vez (`reading 'sheets'` en exceljs) y pasó en 5 corridas seguidas. Parece la carrera de lectura que ya describe `leer.ts`.

## Resultado (2026-12-10, cerrado)
Las corridas las hizo el CTO desde su terminal. Claude revisó cada reporte antes del paso siguiente y miró el resultado en producción con Playwright. Los reportes, con los datos del cliente, están en `~/.cache/erp-recupera/precios-2026-12-10/`, fuera del repo.

| Paso | Reporte | Resultado |
|---|---|---|
| `precios-escribir` | `precios-precios-escribir-20261210-080441.json` | 34 precios y 34 costos, 0 fallidas. Los 502 previos no se tocaron. En el panel se ven los 34. |
| `nuevos-control` | `nuevos-control-20261210-084112.json` | Los 120 códigos (598 a 717) estaban libres. |
| `nuevos` | `nuevos-20261210-084112.json` | 120 productos, 120 fotos y 1.445 unidades en Depósito (la planilla dice depósito en las 120 filas). 2 categorías nuevas. Los 9 controles de conciliación dan OK. |
| `nuevos-precios` | `nuevos-precios-20261210-092050.json` | 120 precios y 120 costos, 0 fallidas. |
| `unidades-escribir` | `unidades-20261210-092405.json` | 19 aplicados (18 de docena a unidad y una baja de precio), 0 fallidos y 0 a medias. El stock por 12 coincide con la planilla en los 18. |

- En el panel se comprobaron el código 598 (foto y precio), los convertidos 212 y 216 (nombre "unidad" y precio por unidad) y el 292 con su precio nuevo.
- Cajas de Multitienda Lider: ninguna abierta antes de `unidades-escribir`. Lo de las ventas sin sincronizar lo confirmó el CTO, porque desde el panel no se ve.
- El precio y el costo por unidad que trae la planilla no son el de la docena dividido entre 12: en la mayoría salen entre un 40 % y un 50 % más altos. Se cargaron tal cual, como decidió el CTO, y el punto queda para confirmar con el cliente.
- Incidente: al CTO no le funcionaba la `service_role` porque había copiado la de otro proyecto de Supabase (otro `ref`). Además pegó en el chat esa clave y la contraseña del dueño de producción. Claude no usó ninguna de las dos. Hay que rotar la clave del otro proyecto y cambiar la contraseña del dueño.
- La CLI de Supabase de esta máquina tiene sesión con una cuenta sin acceso al proyecto de producción (403 al pedir las claves). Por eso el modo `fotos` de `correr.sh` siempre termina pidiendo la clave a mano.
