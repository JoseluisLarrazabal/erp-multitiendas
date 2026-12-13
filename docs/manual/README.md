# Manuales de usuario

Manuales para el personal de los tres negocios (tienda, frial de carnes al vacío y lavandería). Cada manual se lee solo y se
entrega en PDF a la persona de ese rol. La fuente es el Markdown de esta carpeta. Este README es para el equipo técnico y
no se exporta a PDF.

## Qué es cada manual y quién recibe qué PDF

| Archivo | PDF | Para quién |
|---|---|---|
| `vendedor.md` | `vendedor.pdf` | Vendedor de tienda y frial: punto de venta, caja, cobro, sin conexión, reservas y cobro de cuotas |
| `lavanderia.md` | `lavanderia.pdf` | Empleado de lavandería: órdenes, estados, entrega, anulación |
| `encargado-y-dueno.md` | `encargado-y-dueno.pdf` | Encargado y dueño: el panel completo, las diferencias en el punto de venta y lo exclusivo del dueño |
| `contador.md` | `contador.pdf` | Contador: panel de solo lectura, reportes, costos, cajas, créditos y kardex |

Quién recibe qué:

- Vendedor de tienda o frial: `vendedor.pdf`.
- Empleado de lavandería: `lavanderia.pdf`.
- Encargado y dueño: `encargado-y-dueno.pdf` y también `vendedor.pdf`, porque usan el punto de venta. En lavandería,
  además `lavanderia.pdf`.
- Contador: `contador.pdf`.

Otros documentos relacionados: la guía de la sesión de capacitación es `docs/capacitacion.md`; el registro de todas las
reglas que los manuales deben recoger es `docs/decisiones-manual.md`. Los supuestos sin confirmar con el dueño salen en
los manuales como "Por ahora …; está por confirmar con el dueño". Lo interno (seguridad de la base, alojamiento,
migraciones) no entra en ningún manual.

## Estructura de cada manual

- Un solo `#` (título), `##` por capítulo (cada capítulo empieza en página nueva en el PDF) y `###` por tarea.
- Orden: portada corta, "Su día en 5 pasos", "Conozca la pantalla", capítulos con tareas, "Preguntas frecuentes", "Si aparece
  este mensaje" y "Palabras que usa el sistema".
- Se remite a otras secciones por nombre ("ver «Abrir la caja»"), nunca por número de página ni de sección.
- Comillas: "…" para todo texto de pantalla (botones, campos, menús, columnas, mensajes) y «…» solo para remitir a una
  sección del manual.
- Todo texto entre comillas "…" debe existir literalmente en `web/src`. Verificarlo con `grep` antes de citarlo.

## Cómo se declaran las capturas

Cada imagen lleva en la línea anterior un comentario. Los specs de capturas (`web/tests/manual/*.spec.ts`) están escritos a mano: el comentario es su especificación, y quien cambia uno debe cambiar el otro. El último, `99-completo.spec.ts`, lee los nombres de los comentarios y falla si una captura falta, es vieja o sobra; no comprueba las marcas ni el estado.

```
<!-- captura: pos-carrito | /pos con la caja abierta y dos productos en el carrito | marcas: 1=buscador, 2=botón "Cobrar" | viewport: 1280x800 -->
![Texto alternativo](img/pos-carrito.png)
```

- `nombre`: kebab-case sin tildes, con prefijo `pos-`, `frial-`, `lav-` o `panel-`. Si una captura sirve a dos manuales,
  ambos usan el mismo nombre y el mismo estado.
- Segundo campo: pantalla, ruta y estado exacto a preparar (qué hay en el carrito, qué diálogo está abierto, qué rol y
  negocio).
- `marcas`: lista `n=elemento` (con su texto o rol accesible). El spec dibuja (según lo escrito a mano) círculos numerados sobre esos elementos y
  los quita después. Los números deben coincidir con los pasos del texto.
- La imagen nueva se guarda en `img/`. Una PNG que ningún manual cita se borra.

## Cajas de aviso

Se escriben como divs de pandoc. El CSS (`manual.css`) pone el título; no se escribe dentro de la caja.

```
::: bueno-saber
Reglas útiles, 1 a 3 viñetas.
:::

::: cuidado
Lo que no se puede deshacer.
:::

::: si-falla
Qué hacer si algo sale mal.
:::
```

## Regenerar las capturas

Se generan con datos de prueba, nunca con datos del cliente. Nunca correrlas contra producción.

1. En la raíz: `supabase db reset` (carga `supabase/seed.sql`).
2. En `web/`: `pnpm build`.
3. En `web/`: `pnpm manual:capturas`.
4. En la raíz, al terminar: `supabase db reset` otra vez. Las capturas renombran productos y clientes del seed, y los E2E los
   buscan por su nombre original.

**Esto borra la demo local** (`~/.cache/erp-recupera/demo/`): avisar antes y volver a correr `preparar.sh` si hace falta. La
base y el puerto son compartidos: correr un solo verificador a la vez.

## Regenerar los PDF

Desde la raíz del repo: `scripts/manual/exportar.sh`. Necesita `pandoc`, `python3`, `poppler` (`pdftotext`, `pdfinfo`) y `pnpm --dir web install`.
`scripts/manual/paginas.py` escribe la página de cada encabezado en el índice y en las remisiones «Título» (pág. N): renderiza, ubica
cada encabezado y repite hasta que los números coinciden. Si una remisión «…» no coincide con un encabezado, el export falla nombrándola. Los PDF quedan en
`docs/manual/dist/`. Esa carpeta no se versiona: los PDF se entregan, no se guardan en el repo.

## Regla de mantenimiento

Todo PR que cambie algo visible para el usuario (un texto de pantalla, un botón, una regla, un permiso) actualiza en el
mismo PR:

1. `docs/decisiones-manual.md`, con la regla nueva o cambiada;
2. el manual del rol al que afecta;
3. la captura que muestra esa pantalla, si cambió (y su comentario `<!-- captura: ... -->`).
