# Plan: fotos visibles, descuento general claro y bug de caja cerrada (POS)

## Context
Pedido del CTO (2026-12-09):
1. Fotos de producto más visibles. Hoy el POS no muestra fotos, y el panel usa una miniatura de 32 px.
2. Ventas más intuitivas: que se entienda que el descuento general se aplica a toda la venta, aunque tenga productos de tipos distintos.
3. QR en el cobro de cuotas: **queda descartado por el CTO**. El cliente nunca ve la pantalla, y el cobro de cuotas ya tiene el campo "Pago por QR (Bs)" porque reusa `Cobro`. No hay cambio.
4. Bug: al cerrar la caja, la pantalla de venta (buscador + "Venta actual") sigue visible debajo de "Abrir caja".

Decisiones del CTO: fotos en el buscador del POS, en el carrito y en Panel > Productos. Descuento general en **Bs o %**, con el reparto por línea visible. Bug: ocultar la venta mientras la caja está cerrada, conservando el carrito.

Paso 0 (chairman): copiar este plan a `docs/plan-pos-fotos-descuento-caja.md`, con un puntero en la sección de reanudación de `docs/handoff.md` (regla 8).

Tres PRs chicos, de un solo tema cada uno, en este orden. Lo implementa Sonnet; el chairman revisa y verifica.

## PR 1 — `fix(pos)`: la venta queda visible con la caja cerrada
- `web/src/modules/ventas/components/pos-venta.tsx` (~l.150-180): con `fase.cajaId === null && !verCierre`, la `VentaEnCurso` sigue montada (así el carrito se conserva), pero va dentro de un contenedor con `hidden`, y le llegan `atajosBloqueados` en `true` para que F2 y "/" no actúen sin verla. Mientras `verCierre` está activo, se sigue viendo `ResultadoCierre` como hoy.
- Revisar que `PestanasPos` (lavandería) se comporte igual.
- Test: e2e del POS (cerrar la caja, ver solo "Abrir caja", reabrir y encontrar el carrito intacto). Si ya existe un spec de caja, extenderlo.
- Gates: `/code-review` + `/ponytail-review` + `/codex-debug verify-fix` (es commit `fix:`).

## PR 2 — `feat(pos)`: fotos de producto en el POS y miniatura más grande en el panel (RF-CAT-01, RF-VEN-08)
- Datos, sin migración: `catalogo_pos` no devuelve `foto_path`. Se amplía `cargarMarcas` (`web/src/modules/ventas/queries.ts:96`) para que lea `id, marca, foto_path` y devuelva también un mapa `fotos`; el filtro pasa a `.or("marca.not.is.null,foto_path.not.is.null")`. La storage policy `productos_fotos_select` ya permite leer las fotos a cualquier miembro del negocio.
- URLs: se reusa `urlsDeFotos` (`web/src/modules/catalogo/queries.ts:148`, con firma por lote de 1 h). Se firman solo los resultados visibles y las líneas del carrito. Las URLs se cachean en el hook (`use-catalogo.ts`) y se vuelven a firmar al vencer. Sin red no se firma nada: queda el ícono `Package`, igual que en `lista-productos.tsx`.
- UI:
  - `buscador.tsx` (`ListaResultados`): miniatura de ~56 px (`size-14`) a la izquierda de cada resultado, envuelta en `FotoAmpliable`. El clic en la miniatura amplía; el clic en el resto de la fila agrega, como hoy.
  - `carrito.tsx`: miniatura de ~40 px (`size-10`) en cada línea, también con `FotoAmpliable`.
  - `lista-productos.tsx:17` (`MINIATURA`): pasa de `size-8` a `size-12`.
- Mobile 390 px: que la miniatura no rompa la fila. Usar `<img loading="lazy">` como en `lista-productos.tsx`, no `next/image`, porque las URLs firmadas vencen.
- Gates: `/code-review` + `/ponytail-review` + gate de UI (`web-design-guidelines` + `impeccable audit`).

## PR 3 — `feat(ventas)`: descuento general en Bs o %, con reparto visible (RF-VEN-03)
- No cambian ni el servidor ni la RPC. `registrar_venta` sigue recibiendo el descuento de la venta en Bs y validando el tope (`rpc_ventas.sql:439`).
- `domain.ts`, funciones puras con tests de vitest:
  - `descuentoDesdePorcentaje(sumaLineas, pct)`: devuelve centavos redondeados.
  - `repartirDescuento(lineas, descuento)`: replica el prorrateo del servidor (`rpc_ventas.sql:616-621`: `round(desc * acumulado / suma, 2)` acumulado, con la última línea absorbiendo el redondeo). El implementador confirma en la RPC el orden de las líneas y la base (`total_linea`), y escribe un test que compare contra casos calculados a mano, incluido un caso de redondeo.
- `panel-venta.tsx` (l.166-180) pasa a un bloque **"Descuento general (toda la venta)"** con:
  - Un selector segmentado `Bs | %`. El % se valida de 0 a 100 con 2 decimales y se convierte a Bs antes de `resumirCarrito`.
  - Ayuda: "Se reparte entre los N productos según su importe. Para descontar un solo producto, usa el descuento de esa línea." También el tope: "Máximo {tope} % del subtotal."
  - Totales: Subtotal, Descuento general (−Bs X) y Total.
- `carrito.tsx`: cada línea muestra "Desc. general −Bs X" cuando corresponde. El input de línea se renombra a "Descuento de este producto".
- Se alinea el mensaje del tope con el manual (`carrito.ts:221` frente a `docs/manual/lavanderia.md:96`), o se actualiza el manual.
- Gates: `/code-review` + `/ponytail-review` + gate de UI + revisión de un subagente Opus sobre la matemática del reparto (es dinero).

## Verificación (chairman)
- `pnpm -C web tsc --noEmit`, `pnpm -C web test` (vitest) y `pnpm -C web build`.
- Local, en una sola base y un solo puerto (memoria `verificacion-local-compartida`), con Playwright MCP a 1280 y a 390 px:
  - PR 1: cerrar la caja y ver solo "Abrir caja"; reabrir y encontrar el carrito intacto; con la caja cerrada, F2 no hace nada.
  - PR 2: fotos en el buscador y en el carrito; el clic amplía; un producto sin foto muestra el ícono.
  - PR 3: con 3 productos de tipos distintos, un 10 % muestra el reparto por línea, y el total cobrado coincide con `venta_items.descuento_venta` en SQL de solo lectura. Pasar el tope muestra el error y el servidor rechaza igual.
- Después del merge: abrir producción con Playwright (memoria `verificar-vercel-con-playwright`).
- Handoff dentro de cada PR. `main` no tiene branch protection, así que el merge necesita confirmación del CTO.

## No incluido
- Imagen QR del negocio (descartada por el CTO).
- Fotos sin conexión (sin caché de imágenes offline).
