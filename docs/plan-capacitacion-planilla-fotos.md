# Plan: capacitación de la encargada, planilla Lider nueva y foto ampliable


## Contexto

El CTO pidió tres cosas el 2026-12-01:
1. Un artefacto para capacitar a la encargada en los **dos** negocios (Multitienda Lider y Lider Clean).
2. Revisar la planilla de carga, donde el cliente subió cosas nuevas.
3. Que al hacer clic en la foto de un producto, la foto se agrande.

**Lo que dio la revisión de la planilla.** Las tres se bajaron sin login usando los links de `docs/handoff.md`. El importador se corrió en seco.
- **Lider:** 591 filas de datos, 587 aceptadas.
  - **Los 587 tienen foto.** Producción tiene 292.
  - **Por primera vez hay precios:**
    - Costo en 548 filas; 41 no tienen costo.
    - Contado en 589 filas. Es una fórmula: costo + 25 %. En 4 filas (43 a 46) no sigue esa regla.
    - Crédito y mínimo están vacíos.
  - **Códigos:** no hay nuevos (todos van de 1 a 597). Faltan 10: 254, 372, 418, 419, 423, 459, 460, 501, 505 y 511.
    - **459 y 460 están en las filas 2 y 3.** El importador las excluye como "ejemplo" (`reglas.ts:6`, `FILAS_EJEMPLO = [2, 3]`).
    - **Las filas 51 y 64 no tienen código.** El detalle está en el reporte, fuera del repo.
  - **Stock:** la planilla suma 2.665 unidades. Producción importó 2.633.
  - **Avisos del importador:** 19 códigos de barras repetidos y 17 EAN-13 con dígito verificador inválido.
- **Lavandería y frial:** sin cambios; solo tienen las filas de ejemplo.
- **No se pudo comparar contra producción.** La CLI de Supabase da 403 y el MCP apunta a otro proyecto. Hay que comparar antes de escribir nada.

**Foto ampliable.** Ya está hecha en el PR #123 (`feat/foto-ampliable`, del 2026-11-13). Cubre la lista de Productos y la ficha del producto. El CI está verde y el estado es MERGEABLE/CLEAN, pero **no está mergeado**: por eso en producción la foto no se agranda. El CTO confirmó que "Productos" es el lugar.

**Decisiones del CTO (2026-12-01):** la capacitación cubre los dos negocios. Los precios se importan con un script. Las fotos que faltan se suben volviendo a correr el importador. La foto ampliable va en Productos.

## Pasos

### 1. Cerrar el PR #123 (foto ampliable)
- Rebase sobre `main` si hace falta. Gates de la regla 2:
  - `/code-review` y `/ponytail-review`, corridos desde la sesión principal (memoria: el `/code-review` delegado revisa `main`).
  - Gate de UI del skill `ui-workflow`. Ya hay capturas en `~/.cache/erp-recupera/foto-ampliable/`; se suman la del modo oscuro y una a 360 px.
- **`main` no tiene branch protection** (comprobado): **pido confirmación al CTO antes de mergear** (regla 4).
- Después del merge, verificar en producción con Playwright: login del dueño (la contraseña la escribe el CTO), entrar a `/panel/productos`, hacer clic en una miniatura, ver la foto grande y cerrar con Escape.

### 2. Importador: regla de filas de ejemplo y script de precios (PR `feat/importacion-precios`, Sonnet)
- **`reglas.ts`:** una fila 2 o 3 cuenta como ejemplo solo si está vacía o su código es `REF-…` (el ejemplo original era `REF-001`). Las filas reales que el cliente puso ahí vuelven a entrar, como 459 y 460 con sus fotos. Actualizar `reglas.test.ts` y `plan.test.ts`.
- **`leer.ts`:** sumar las columnas opcionales `costo` ("Precio costo (Bs)") y `contado` ("Precio contado (Bs)"). Se lee el `result` de la fórmula.
- **Script nuevo `src/precios.ts`** (`pnpm precios`). Entra con **la sesión del dueño**: `SUPABASE_URL`, la clave anon, `ERP_CORREO` y `ERP_CLAVE` en el entorno.
  - No usa service_role ni migraciones. Reusa las RPC del panel: `guardar_precios` (contado en BOB) y `fijar_costos` (motivo "Carga inicial desde planilla"). Las dos quedan auditadas a nombre del usuario. Mismo patrón que `guardarGrilla` en `web/src/modules/catalogo/actions.ts:152-190`.
  - Lee el estado de producción como usuario autenticado (`productos_lista` y su stock y costos).
  - **Empareja por código y exige que el nombre normalizado coincida.** Si el nombre no coincide, la fila no se escribe y va al reporte.
  - **No pisa precios ni costos que ya existan.** Los productos que ya tienen alguno se saltan y se reportan.
  - Corre en lotes de 200 (el tope de las RPC).
  - `--seco` es el modo por defecto. `--escribir` exige `--produccion` si la URL no es local, igual que `main.ts`.
  - El reporte JSON va fuera del repo, con `rutaDentroDeRepo`. Contiene:
    - las diferencias de nombre;
    - los productos con precio previo;
    - las filas sin costo;
    - las 4 filas donde el contado no es costo + 25 %;
    - **el stock de la planilla contra el de producción, producto por producto**. No se toca: si hay diferencias, se corrigen con un conteo físico desde el panel;
    - las categorías de la planilla que no existen en producción.
- **Tests:** Vitest con la planilla de prueba (`tests/xlsx.ts` ya tiene esas columnas). Una integración local en `tests/integracion/` que corra el script contra Supabase local con el dueño del seed y verifique `producto_precios`, `stock.costo_promedio` y que una segunda corrida no cambie nada.
- **Gates:** riesgo **sensible**, porque mueve dinero. Van `/code-review`, `/ponytail-review`, `/security-review` y la revisión de un subagente Opus. Con confirmación del CTO para el merge.

### 3. Corridas contra producción (las hace el CTO; yo preparo los comandos y leo los reportes)
1. `pnpm precios` (sin `--escribir` es seco), con la sesión del dueño. Reviso el reporte: diferencias de nombre, stock y categorías nuevas. **Si aparece algo raro, paro y se lo llevo al CTO.**
2. Importador en seco y después en real (`--produccion`, con service_role) para subir las fotos que faltan. No pisa fotos ni stock y no crea productos que ya existen. Antes, confirmo con el paso 1 que no va a crear categorías ni productos nuevos que no se buscan.
3. `pnpm precios --escribir --produccion`.
4. Para verificar, vuelvo a correr el seco: tiene que dar 0 pendientes. Además, con Playwright miro en el panel la grilla "Precios" con valores en Bs y miniaturas en la lista de Productos.

### 4. Artefacto de capacitación (después de los pasos 1 a 3, para que muestre el estado real)
- Cargo los skills `ui-workflow`, `artifact-design` y el quickstart del Artifact (`intent: "other"`). Contenido redactado por un subagente Sonnet; el chairman revisa y publica.
- **Fuente única:** `docs/manual/encargado-y-dueno.md`, `docs/manual/lavanderia.md`, `docs/manual/vendedor.md` y `docs/capacitacion.md`. Cada paso sale de esos manuales; nada inventado. Capturas de `docs/manual/img/` (datos ficticios de la demo).
- **Estructura:** una página interactiva con selector de negocio (Tienda / Lavandería) y módulos en orden de uso diario:
  - entrar y negocio activo;
  - apertura y cierre de caja;
  - venta en el POS;
  - productos y foto ampliable;
  - precios y tipo de cambio;
  - inventario: entrada, salida, conteo y kardex;
  - ventas: anular y devolver;
  - reservas y créditos;
  - clientes, proveedores y compras;
  - reconciliación;
  - reportes;
  - en Lavandería: órdenes, estados, insumos y usuarios;
  - "Qué NO puede hacer la encargada" (de la matriz de `docs/capacitacion.md`);
  - "Si aparece este mensaje".

  Cada módulo tiene pasos, una tarea de práctica para marcar y 2 o 3 preguntas rápidas con respuesta.
- Si se publica, queda privado; el CTO decide si lo comparte. Enlace en el handoff.

### 5. Cierre
- `docs/handoff.md` con lo hecho, los enlaces, lo no verificado y la lista para el cliente:
  - filas 51 y 64 sin código;
  - los 10 códigos que faltan;
  - los EAN inválidos;
  - las diferencias de stock para el conteo;
  - las 41 filas sin costo.
- Las cargas en producción quedan registradas según la regla 14: qué se hizo, quién lo aprobó, la evidencia y cómo revertirlo. Para revertir precios: `guardar_precios` con `null`. Los costos no se revierten porque el kardex es append-only: se corrigen con otro `fijar_costos`.
- Al final aviso "buen momento para /compact".

## Archivos críticos
- `web/src/components/ui/foto-ampliable.tsx`, `web/src/modules/catalogo/components/{lista-productos,foto-campo}.tsx` (PR #123)
- `scripts/importacion/src/{reglas,leer,plan,main}.ts`, `src/precios.ts` (nuevo) y `tests/`
- RPC que se reusan: `guardar_precios` (`supabase/migrations/20261108130000_auditoria_entrega_a.sql:1217`) y `fijar_costos` (`20261101140100_rpc_inventario.sql:428`)

## Trampas
- La planilla es pública con el enlace. Los datos del cliente nunca entran al repo: las copias y los reportes quedan en el scratchpad o en `~/.cache/erp-recupera/`.
- Si el contado está en BOB, no depende del tipo de cambio.
- El tope de descuento sigue en 0 y no hay precio mínimo: el piso de precio queda igual al contado.
- Producción quedó con datos de práctica. La limpieza previa al paralelo **no** puede borrar estos precios: revisar el alcance de `scripts/limpieza/` antes de correrla.
- Codex está sin cuota hasta el 2026-12-03: va como "no verificado" en los PRs.

## Verificación
- PR #123: CI verde y Playwright en producción (clic, foto grande, Escape).
- Importador: `pnpm typecheck`, `pnpm test`, la integración local y el CI verde.
- Producción: el seco posterior da 0 pendientes, la grilla "Precios" muestra los valores, 587 o más productos tienen foto y stock = kardex (eso ya lo verifica el reporte del importador).
- Artefacto: lo publico y lo reviso con capturas a 1440 y 390 px, en tema claro y oscuro.
