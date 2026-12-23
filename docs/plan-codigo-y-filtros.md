# Plan: código siempre visible y filtros por características

Estado: **culminado el 2026-12-23** (aprobado por el CTO el 2026-12-22). PR 1: #145. PR 2: #146, con su migración en producción.
Resultado, evidencia y lo no verificado: `docs/handoff.md`. Decisiones aprobadas con el plan:
las características salen del nombre del producto; el código se agrega a la nota impresa; en los 120 artículos
recodificados el 2026-12-10 manda el código del sistema.

**Objetivo:** que el código del producto se reconozca en toda pantalla, y poder filtrar por pulgadas, litros, etc. en Productos, Inventario y punto de venta (POS). Son dos PRs, primero el código.

## Lo que encontré
- El código ("Código interno" del Excel) ya está cargado y ya sale en Productos, Inventario, Precios y POS. Pero es un número chico y gris, casi siempre sin la palabra "Código" y en el POS pegado al de barras.
- Falta del todo en la nota impresa, la lista de reservas y el producto ya elegido al reservar.
- **Ojo:** 120 artículos tienen en el Excel un código que ya usaba otro producto, y se cargaron desde el 598. El "1" de esas filas es el 598 en el sistema.
- Las características no tienen campo propio: están en el nombre (`tv 32' smart`). En producción: 47 de 48 televisores con pulgadas, 22 de 22 lavadoras con kg, 16 de 16 microondas con litros, 16 de 21 cocinas con hornillas.

## PR 1: `feat(catalogo)`, código visible (RF-CAT-01)
1. Componente `CodigoProducto` en `web/src/components/ui/`: "Cód. 494", legible y con buen contraste. El de barras va aparte.
2. Usarlo donde hoy sale el número suelto: listas de Productos, Inventario, Precios, conteo, vencimientos, selector de producto, buscador y carrito del POS, detalle de venta y devolución.
3. Agregarlo donde falta: `nota-venta.tsx`, `form-reserva.tsx` y `reservas-pos.tsx` (este necesita leer el código en `queries-reservas.ts`).

## PR 2: `feat(catalogo)`, filtros por características (RF nuevo en `docs/srs.md`)
1. Migración: una función SQL lee el nombre y llena `productos.caracteristicas`, columna generada. Claves: pulgadas, litros, ml, kg, watts, hornillas, velocidades, piezas y cm. Acepta las variantes reales (`32'`, `32¨`, `lts`, `ornillas`).
2. La columna se suma al final de `productos_lista` e `inventario_lista` (esta también gana categoría). Una vista nueva da los valores por categoría, con la misma RLS que `marcas_productos`.
3. Productos e Inventario: al elegir categoría y buscar, aparecen solo sus filtros (Televisores: "Pulgadas"). Inventario gana además el filtro de categoría.
4. POS: al escribir "tv" salen botones con cantidad (32" · 43" · 50"). Se calculan sobre todas las coincidencias, no sobre las 50 visibles, y funcionan sin conexión.
5. Búsqueda del panel por palabras sueltas, como ya hace el POS: hoy "sharp 32" no encuentra nada. Cubre color, QLED o smart sin más filtros.

## Trampas
- El catálogo guardado sin conexión no trae la columna: el campo es opcional al leerlo, o el POS no abriría sin red.
- La migración va a producción antes del merge, porque la web nueva lee esas columnas. La aplico solo con tu visto bueno.
- Un producto sin el dato en el nombre no sale en el filtro; se arregla editando el nombre. "Jarra 2.5 hs" (5 casos) queda fuera hasta que el cliente diga si son litros.

## Verificación
- Typecheck, Vitest, pgTAP (variantes de nombre y RLS), build y e2e de catálogo, inventario, POS y POS sin conexión.
- Playwright a 1280 y 390 px, en local y luego en producción; los conteos del filtro se comparan con SQL.
- Gates: PR 1 `/code-review low`; PR 2 `high`, `/security-review` y revisión de Opus; ambos `/ponytail-review` y gate de UI. Implementa Sonnet.
- Handoff al día en cada PR; las capturas de los manuales se regeneran una vez, en PR 2. Al aprobarse, este plan se copia a `docs/plan-codigo-y-filtros.md`.
