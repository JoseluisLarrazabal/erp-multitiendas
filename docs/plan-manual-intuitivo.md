# Plan: manuales de usuario nuevos, intuitivos y al día (PDF por rol)

Estado: aprobado por el CTO el 2026-12-13; en ejecución en la rama `docs/manual-intuitivo`.

Avance (2026-12-13):

- Pasos 1 y 4 hechos: rama, plan y estilo del PDF (índice, cajas, pie de página), comprobado en un PDF de prueba.
- Paso 2: los cuatro manuales están escritos. `contador.md` y `README.md`, revisados; `vendedor.md`, `lavanderia.md` y
  `encargado-y-dueno.md`, en corrección tras la revisión del chairman.
- Sigue el paso 3 (capturas): cada manual declara las suyas en los comentarios `<!-- captura: … -->`. Convenciones en
  `docs/manual/README.md`.

## Contexto

El CTO pidió el 2026-12-13 un manual de usuario para entregar al cliente y su personal. Ya existen 4 manuales por rol
en `docs/manual/` (2026-11-09, plan `docs/plan-manual-usuario.md`), pero:

- son de consulta y densos (el del encargado y dueño tiene 926 líneas, unas 31 páginas): sirven para buscar una regla,
  no para que un trabajador aprenda;
- están desactualizados: #127 (con la caja cerrada se oculta la zona de venta; `vendedor.md:56` dice lo contrario),
  #128 (cobro de cuotas en un solo diálogo con QR y efectivo), #129 (fotos en el buscador y el carrito del POS), #123
  (foto ampliable). Las capturas son del 2026-11-11, anteriores a esos cambios.

Decisión del CTO (2026-12-13): **borrar los manuales actuales y escribir nuevos**, al día, más intuitivos, con capturas,
pasos y explicaciones. Formato: **PDF imprimible** por rol (mismo circuito: Markdown en `docs/manual/`, PDF con
`scripts/manual/exportar.sh`, `dist/` sin versionar).

Las reglas no se pierden: su fuente sigue siendo `docs/decisiones-manual.md`, y cada regla vigente que afecta a un rol
entra en su manual nuevo en lenguaje llano (caja "Bueno saber").

## Manuales (mismos 4 archivos y roles)

| Archivo | Para quién |
|---|---|
| `vendedor.md` | vendedor de tienda y frial (POS) |
| `lavanderia.md` | empleado de lavandería |
| `encargado-y-dueno.md` | encargado y dueño: panel, diferencias en el POS y capítulo "Solo el dueño" |
| `contador.md` | contador: consulta, reportes y costos |

Se mantienen los nombres para no romper `exportar.sh`, `README.md`, `capacitacion.md:205` ni las referencias de
`decisiones-manual.md`.

## Molde de cada manual (lo que lo hace intuitivo)

1. **Portada corta:** para quién es, qué va a poder hacer, cómo leerlo.
2. **"Su día en 5 pasos":** una página resumen del flujo diario (ej. vendedor: entrar → abrir caja → vender → cobrar →
   cerrar caja), cada paso con la página donde se explica.
3. **"Conozca la pantalla":** captura con números sobre cada zona y una lista que dice qué es cada número.
4. **Tareas "¿Cómo…?"**, una por sección, siempre igual:
   - "Para qué sirve" (1 o 2 líneas);
   - pasos numerados, un verbo por paso, textos de pantalla entre comillas copiados del código;
   - captura con números que coinciden con los pasos;
   - caja **Bueno saber** (reglas de `decisiones-manual.md` que aplican), caja **Cuidado** (lo que no se deshace) y,
     si hace falta, **Si algo sale mal**.
5. **Preguntas frecuentes** (de `capacitacion.md` y del artefacto de capacitación: caja abierta varios días no sale en
   "Hoy", venta sin conexión, actualización del POS, etc.).
6. **"Si aparece este mensaje":** tabla mensaje → qué significa → qué hacer, con los mensajes de
   `web/src/lib/erp-errores.ts` que ve ese rol.
7. **Palabras que usa el sistema:** glosario corto (caja, arqueo, kardex, reconciliación, lista de precios…).

Encargado y dueño ordenado por frecuencia: "Todos los días", "Cada semana", "Cuando hace falta", "Solo el dueño".

Redacción (igual que antes): usted, sin voseo, infinitivo o imperativo; frases cortas; un tema por párrafo; cada manual
se lee solo; supuestos sin confirmar escritos como "por ahora…, a confirmar con el cliente"; nada interno (RLS, hosting,
migraciones).

## Capturas con números

- Se regeneran todas desde el seed local (`supabase db reset`), nunca desde producción. Viewport 1280×800 (POS móvil
  390 px donde el manual lo explique).
- Nuevo helper en `web/tests/manual/capturas.spec.ts`: `marcar(page, [[locator, n], …])` inyecta círculos numerados
  sobre los elementos antes del `screenshot` y los quita después. Así la captura y los pasos usan los mismos números.
- Cada manual declara sus capturas en un comentario junto a la imagen:
  `<!-- captura: nombre | pantalla y estado | marcas: 1=…, 2=… -->`. El spec genera exactamente esa lista.
- Nuevas, además de las 25 de hoy: caja cerrada, buscador con fotos, carrito con fotos, descuento general, cobro mixto,
  movimiento de caja, resultado del cierre, consulta rápida, cliente nuevo, cambio de contraseña, cobro de cuota (diálogo
  nuevo), orden de lavandería con cambio de estado y entrega, y en el panel: producto nuevo, foto ampliada, tipo de
  cambio, salida, traslado, conteo, kardex, vencimientos, cajas y su detalle, clientes, detalle de crédito, órdenes,
  dispositivos, descuento y datos del negocio. Total estimado 45 a 50 PNG (unos 3 a 4 MB).
- Las PNG viejas que nadie cita se borran.
- Producto con foto en el seed: el spec sube una imagen de prueba generada en la corrida (como `catalogo.spec.ts`), no
  fotos del cliente.

## Presentación del PDF

`docs/manual/manual.css` y `scripts/manual/exportar.sh`:
- índice automático (`--toc`, 2 niveles) y salto de página por capítulo;
- cajas "Bueno saber", "Cuidado" y "Si algo sale mal" con divs de pandoc (`::: bueno-saber`), con color y borde que se
  imprimen bien en blanco y negro;
- capturas a ancho completo con borde, letra 11–12 pt, pie con nombre del manual y número de página.

## Pasos

1. Rama `docs/manual-intuitivo` desde `main`. Guardar este plan en `docs/plan-manual-intuitivo.md` y el puntero en la
   reanudación de `docs/handoff.md` (reglas 8 y 8.b).
2. **Redacción, 3 subagentes Sonnet en paralelo** (leen `decisiones-manual.md`, `capacitacion.md`, el manual viejo de su
   rol y el código de las pantallas para copiar textos exactos):
   - A: `vendedor.md` y `lavanderia.md` (`web/src/modules/{ventas,caja,catalogo,creditos,…}`, `web/src/app/(pos)`);
   - B: `encargado-y-dueno.md` (`web/src/app/(panel)/panel/**`, `web/src/components/panel/`, menú y permisos);
   - C: `contador.md`, `README.md` nuevo (a quién va cada PDF, cómo regenerar, regla de mantenimiento) y el ajuste de
     `capacitacion.md` si cita secciones que cambian.
   Borran el manual viejo de su rol al reemplazarlo. Cada uno deja la lista de capturas en los comentarios.
3. **Capturas, 1 subagente Sonnet:** helper `marcar`, todas las capturas declaradas, borrar las no citadas. Corre bajo
   `flock` del scratchpad (`erp-db.lock`): `supabase db reset`, `pnpm build`, `pnpm manual:capturas`.
   **Esto borra la demo local** (`~/.cache/erp-recupera/demo/`): avisar al CTO y correr `preparar.sh` si la necesita.
4. **Presentación, 1 subagente Haiku:** CSS y flags de pandoc del punto anterior (edición mecánica de 2 archivos).
5. **Chairman revisa cada PNG** (que muestre el paso, números en su sitio, sin datos raros ni errores en pantalla). Lo
   que falle vuelve al subagente de capturas.
6. **Trazabilidad, Sonnet nuevo:**
   - cada regla vigente o supuesto de `decisiones-manual.md` que afecta a un rol está en su manual, o se marca interna;
   - cada texto entre comillas de los manuales existe en `web/src` (grep);
   - cada captura citada existe y ninguna sobra;
   - los cambios #123, #127, #128, #129 y #131 están descritos.
   Lo que encuentre lo corrige otro Sonnet.
7. Exportar (`scripts/manual/exportar.sh`) y revisar con Read al menos 3 páginas de cada PDF (portada, una tarea, la
   tabla de mensajes).
8. Gates (riesgo bajo: docs + herramienta de capturas, sin código de producto): `/code-review` sobre el spec, el CSS y
   el script. Codex: el hook.
9. Cerrar: commit `docs:` sin atribución de IA, push, PR, CI verde, merge según regla 4 (sin branch protection: verificar
   `gh pr checks` antes). Actualizar `docs/handoff.md` (sacar "manual desactualizado", anotar dónde están los PDF) y
   `decisiones-manual.md` ("Cómo se usa", si cambia algo). Entregar al CTO las rutas de los 4 PDF en `docs/manual/dist/`.

## Trampas

- **Textos inventados:** un botón citado que no existe confunde más que no tener manual. El grep del paso 6 es
  obligatorio.
- **Datos del cliente:** ninguna captura desde producción; el repo es público.
- **Base compartida:** una base y un puerto; solo un verificador a la vez, bajo `flock`.
- **Capturas inestables:** fechas, números de nota y dólar paralelo cambian; el spec ya mockea `/api/dolar-paralelo`.
  No se comparan contra referencia: solo se regeneran.
- **CI:** las capturas siguen en `playwright.manual.config.ts`, fuera del CI.
- **Fuera de alcance:** el artefacto de capacitación y la presentación usan capturas viejas; no se tocan en este PR.

## Verificación

- `pnpm manual:capturas` genera todas las PNG sin fallos; el chairman miró cada una.
- Grep de textos entre comillas contra `web/src`: ninguno sin encontrar.
- Tabla de cobertura de `decisiones-manual.md` sin huecos.
- `scripts/manual/exportar.sh` genera 4 PDF A4 con índice, cajas y capturas embebidas; páginas revisadas con Read.
- `typecheck`/`lint` de `web/` pasan con el spec cambiado; CI verde. El PR toca solo `docs/`, `web/tests/manual/`,
  `scripts/manual/`.
