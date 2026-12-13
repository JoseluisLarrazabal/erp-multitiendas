# Manual del contador

Este manual es para el contador de un negocio (tienda, frial de carnes al vacío o lavandería). El contador mira el panel
para controlar ventas, cajas, créditos, inventario, costos y ganancias. No vende, no anula, no devuelve y no cambia datos.
Solo puede resolver las revisiones de "Reconciliación".

Al terminar de leerlo podrá sacar reportes, descargarlos a Excel, revisar el arqueo de cada caja y seguir el historial de
un producto. Léalo en orden la primera vez. Después úselo como consulta: cada tarea tiene sus pasos y sus avisos.

Los textos entre comillas son los que aparecen en pantalla.

## Su día en 5 pasos

1. **Entre al sistema** y elija el negocio (ver «Entrar y elegir el negocio»).
2. **Mire el Inicio:** ventas de hoy, cajas abiertas y lo que está por atender (ver «Conozca la pantalla»).
3. **Revise las cajas:** compare esperado, contado y diferencia de cada caja (ver «Revisar una caja»).
4. **Resuelva las revisiones** de ventas hechas sin conexión y cobros por QR (ver «Reconciliar ventas y cobros por QR»).
5. **Saque el reporte** que necesite y descárguelo a Excel (ver «Sacar un reporte»).

## Conozca la pantalla

Esta es la pantalla de Inicio del contador.

<!-- captura: panel-inicio-contador | /panel con el contador de la tienda de demostración; negocio tienda; día con ventas, una caja abierta y una venta por revisar | marcas: 1=recuadro con el nombre del negocio, arriba del menú, 2=menú de la izquierda con los grupos "Ventas", "Inventario" y "Dinero", 3=botón "Ver reportes", 4=bloque "Ventas de hoy", 5=bloque "Por atender", 6=bloque "Cajas abiertas" | viewport: 1280x800 -->
![Inicio del contador con ventas de hoy, por atender y cajas abiertas](img/panel-inicio-contador.png)

1. **Negocio activo.** Dice qué negocio está mirando. Si trabaja en más de uno, aquí mismo lo cambia. El panel muestra solo
   los datos de ese negocio.
2. **Menú de la izquierda.** Agrupa las pantallas que usted puede ver: "Ventas", "Inventario" y "Dinero".
3. **Ver reportes.** Lleva a los reportes.
4. **Ventas de hoy.** Muestra el total del día y, si hay costos cargados, la "Utilidad de hoy".
5. **Por atender.** Lista ventas y movimientos de caja por revisar. En el frial también los lotes por vencer y, en
   lavandería, las órdenes sin recoger. Sus botones ("Reconciliar", "Revisar") llevan a "Reconciliación".
6. **Cajas abiertas.** Muestra qué equipos tienen la caja abierta ahora. "Ver cajas" abre el detalle.

Más abajo el Inicio muestra "Créditos y pagos" (solo las "Cuotas vencidas"), "Stock bajo" y "Más vendidos de la semana".

::: bueno-saber
- El menú muestra solo lo que su rol puede ver. Si falta una pantalla, su rol no la tiene.
- Los costos, la ganancia y el valor del stock los ven solo el dueño, el encargado y el contador. El vendedor no los ve.
:::

## Entrar y elegir el negocio

### Entrar al sistema

Para qué sirve: abrir su sesión en el panel.

Abra la dirección del sistema en Chrome o Edge (en el celular, Chrome en Android o Safari en iPhone). Firefox no está
soportado.

1. Escriba su correo.
2. Escriba su contraseña.
3. Pulse "Ingresar".

<!-- captura: login | /login sin sesión iniciada, campos vacíos | marcas: 1=campo "Correo", 2=campo "Contraseña", 3=botón "Ingresar" | viewport: 1280x800 -->
![Pantalla de ingreso con Correo, Contraseña e Ingresar](img/login.png)

::: bueno-saber
- El dueño crea las cuentas y le entrega la contraseña inicial en persona.
- Si la olvida, el dueño se la restablece.
:::

### Elegir el negocio

Para qué sirve: ver los datos de otro negocio. Solo aplica si usted trabaja en más de uno.

1. Pulse el recuadro con el nombre del negocio, arriba del menú.
2. Elija el negocio.

Los reportes, las cajas y los créditos de otro negocio se ven solo después de cambiar de negocio.

### Cambiar la contraseña o salir

1. Pulse "Cambiar contraseña" (está junto a "Cerrar sesión").
2. Escriba la "Contraseña actual".
3. Escriba la "Contraseña nueva" y repítala en "Repite la contraseña nueva".
4. Confirme con "Cambiar contraseña".

La contraseña nueva necesita 8 o más caracteres, con letras y números. Para salir, pulse "Cerrar sesión".

::: bueno-saber
Cambiar la contraseña y cerrar sesión necesitan conexión a internet.
:::

## Qué puede y qué no puede hacer

| Pantalla | Qué puede hacer |
|---|---|
| "Ventas" | Ver cada venta con sus líneas, pagos y devoluciones. No anula ni devuelve |
| "Reconciliación" | Revisar las ventas hechas sin conexión y los cobros por QR (ver «Reconciliar ventas y cobros por QR») |
| "Órdenes" (solo lavandería) | Ver las órdenes. No cambia estados ni anula |
| "Productos" | Ver el catálogo con costos. No crea ni edita |
| "Inventario" | Ver el stock por ubicación, el kardex y los vencimientos (frial). No registra entradas, salidas ni conteos |
| "Cajas" | Ver el arqueo de cada caja |
| "Créditos" (tienda y frial) | Ver las cuentas por cobrar. No crea créditos ni cobra cuotas |
| "Reportes" | Ver y descargar los reportes, con costos y ganancia |

::: bueno-saber
Si abre a mano una pantalla que su rol no tiene, el sistema no muestra ningún mensaje: lo devuelve al Inicio.
:::

::: cuidado
El contador **no** puede vender, anular, devolver, cobrar cuotas, crear créditos, cambiar precios ni stock, registrar
compras, ni administrar usuarios o dispositivos. No ve "Precios", "Tipo de cambio", "Clientes", "Proveedores",
"Compras", "Usuarios", "Dispositivos", "Descuento" ni "Datos del negocio". Si necesita algo de eso, pídalo al dueño o al
encargado.
:::

## Reportes

### Sacar un reporte

Para qué sirve: ver ventas, caja o stock de un período y guardarlos en Excel.

1. Pulse "Reportes" en el menú.
2. Elija el reporte en la barra de pestañas.
3. Elija las fechas "Desde" y "Hasta". Los atajos "Hoy", "Este mes" y "Mes anterior" llenan las dos.
4. Elija "Agrupar por", si el reporte lo ofrece.
5. Pulse "Aplicar".
6. Pulse "Descargar Excel" para guardar los datos.

<!-- captura: panel-reportes | /panel/reportes como contador de la tienda; pestaña "Ventas", rango "Este mes", agrupado por día, con datos | marcas: 1=enlace "Reportes" del menú, 2=barra de pestañas de reportes, 3=campos "Desde" y "Hasta" y atajos de fecha, 4=selector "Agrupar por", 5=botón "Aplicar", 6=botón "Descargar Excel" | viewport: 1280x800 -->
![Pantalla de reportes con filtros, tabla y el botón Descargar Excel](img/panel-reportes.png)

Reportes de cada negocio:

- **Tienda:** "Ventas" (se agrupa por día, vendedor, producto, categoría o marca), "Más vendidos", "Stock" y "Caja".
- **Frial:** "Ventas" (por día o por corte, con kilos), "Stock" y "Caja". El botón "Vencimientos" muestra los lotes por
  vencer.
- **Lavandería:** "Ingresos" (por día o por servicio, con kilos), "Insumos" y "Caja".

::: bueno-saber
- Bajo la barra de reportes, un texto dice qué cuenta ese reporte y por qué día. Léalo antes de comparar cifras.
- El rango máximo es de 366 días y 5.000 filas. Si lo supera, el sistema pide acortar el rango.
- No hay PDF, gráficos, reportes por correo ni un resumen de los tres negocios juntos. Se saca un reporte por negocio.
- El archivo se llama `<reporte>-<negocio>-<desde>-<hasta>.xlsx`.
:::

::: cuidado
Si vuelve a guardar el Excel como CSV y lo abre en otro programa, un texto que empiece con `=`, `+`, `-` o `@` puede
interpretarse como fórmula. Revise los textos raros antes de usar el archivo.
:::

::: si-falla
- "El reporte tiene demasiadas filas. Acota el rango de fechas.": elija menos días o un filtro y pulse "Aplicar".
- "No hay datos para este reporte con los filtros elegidos.": pruebe con otro rango, por ejemplo "Este mes".
:::

### Qué cuenta cada reporte

"Ventas" cuenta lo vendido. "Caja" cuenta lo cobrado. Por eso no tienen por qué dar lo mismo.

- **"Ventas":** una venta a crédito entra entera el día de la venta. Una reserva entra el día en que se completa. Los
  anticipos, las cuotas y el interés no entran aquí, sino en "Caja".
- **"Caja":** cada caja cuenta por el **día en que se abrió**. Una caja abierta varios días aparece solo en el día en que
  se abrió: no sale en "Hoy" si se abrió ayer. Para verla, incluya el día de apertura en el rango, o mire "Cajas abiertas"
  en el Inicio.
- **"Caja" y ventas sin conexión:** una venta hecha sin conexión cuenta en la caja donde se hizo, aunque llegue después.
- **"Caja" cerrada:** esperado, contado y diferencia son los del cierre. Lo que llegó después se ve en el detalle de esa
  caja.
- **"Ingresos" (lavandería):** cuenta las órdenes recibidas, por el día en que llegaron al sistema. La orden se cobra al
  recibirla. Una orden anulada no cuenta.
- **"Insumos" (lavandería):** es el gasto en insumos: cantidad por costo, por insumo y día. Un consumo sin costo no suma. Los
  consumos revertidos no cuentan.
- **"Stock":** se calcula al día de hoy. Con "Mostrar" elija "Todo", "Stock bajo" o "Sin movimiento".

::: bueno-saber
- La fecha de una venta es el día en que llegó al servidor, en hora de La Paz. Una venta hecha sin conexión cuenta el día en
  que se envió, no el día en que se cobró.
- Una devolución resta en su propia fecha.
- Las fechas cuentan ambos días (el "Desde" y el "Hasta").
:::

### Entender costos y ganancia

- La ganancia es el neto menos la cantidad por el costo que tenía el producto al venderse.
- Un producto sin costo cargado no suma ganancia y se cuenta aparte. El reporte avisa "línea sin costo cargado: la
  ganancia está incompleta" (o "líneas sin costo cargado").
- Los servicios de lavandería no tienen costo.
- En "Stock", el valor sale del costo de cada producto. Si hay productos con stock y sin costo, el reporte avisa que el
  valor está incompleto.
- El total del valor solo aparece con "Mostrar: Todo". Con otro filtro la celda queda vacía.
- El peso de un paquete cambiado afecta los kilos de ventas pasadas del frial, porque el reporte usa el peso actual.

::: bueno-saber
Por ahora el costo de un producto se calcula como promedio ponderado de sus entradas. Está por confirmar con el dueño.
:::

## Cajas, ventas y créditos

### Revisar una caja

Para qué sirve: comprobar que el efectivo de cada caja cuadra al cierre.

1. Pulse "Cajas" en el menú.
2. Busque la sesión de caja por "Equipo", "Apertura" y "Cierre".
3. Compare "Esperado", "Contado" y "Diferencia".
4. Pulse la sesión para ver su detalle.

<!-- captura: panel-cajas | /panel/cajas como contador de la tienda; una caja cerrada con diferencia y una abierta | marcas: 1=enlace "Cajas" del menú, 2=columnas "Equipo", "Apertura" y "Cierre", 3=columnas "Esperado", "Contado" y "Diferencia", 4=primera sesión de la lista | viewport: 1280x800 -->
![Lista de cajas con esperado, contado y diferencia](img/panel-cajas.png)

<!-- captura: panel-caja-detalle | /panel/cajas/<id> de una caja cerrada con ventas en efectivo, un gasto y un retiro | marcas: 1=línea "Efectivo inicial", 2=línea "Ventas en efectivo", 3=línea "Esperado al cierre", 4=línea "Contado", 5=línea "Diferencia" | viewport: 1280x800 -->
![Detalle de una caja con su arqueo](img/panel-caja-detalle.png)

1. **Efectivo inicial:** lo que había al abrir.
2. **Ventas en efectivo:** lo cobrado en efectivo.
3. **Esperado al cierre:** lo que debía haber.
4. **Contado:** lo que el cajero contó.
5. **Diferencia:** contado menos esperado.

El detalle muestra "Efectivo inicial", "Ventas en efectivo", "Ingresos", "Gastos", "Retiros", "Devoluciones en
efectivo", "Esperado", "Contado" y "Diferencia", más "QR (cobrado menos devuelto)". La diferencia sale como "Sin
diferencia", "Sobrante" o "Faltante".

::: bueno-saber
- El cajero no ve el esperado mientras la caja está abierta (arqueo ciego). "Contado" y "Diferencia" aparecen cuando el
  cajero cierra la caja. Usted sí ve el esperado.
- Con reservas o créditos, el detalle suma los anticipos y las cuotas cobradas en efectivo. "Cuotas de crédito en
  efectivo" puede salir negativo si se anuló el pago de una cuota y el efectivo se devolvió desde esa caja.
- En una caja cerrada el esperado se llama "Esperado al cierre". Si después llegaron ventas hechas sin conexión, el arqueo
  del cierre no cambia: aparece un aviso y una línea aparte, "Esperado con lo que llegó después".
- Una venta anulada sale del esperado.
- Las ventas rechazadas al enviar no entran en el esperado ni impiden el cierre. El efectivo que el cliente pagó aparece como
  diferencia hasta que el encargado las reintente o las descarte.
- Los pagos a proveedor no pasan por la caja del punto de venta: aparecen en la caja solo si se registró además un gasto.
- El detalle muestra las 200 ventas y los 200 movimientos más recientes, con el aviso "Mostrando N de M". Los totales no se
  calculan sobre esa lista cortada.
:::

### Revisar una venta

Para qué sirve: ver una venta con sus líneas, pagos y devoluciones.

1. Pulse "Ventas" en el menú.
2. Filtre por "Número", "Estado" ("Completada" o "Anulada"), "Equipo", "Desde" y "Hasta".
3. Pulse la venta para abrir su detalle.

<!-- captura: panel-venta-detalle | /panel/ventas/<id> de una venta completada con dos líneas y pago mixto | marcas: 1=encabezado con número y estado de la venta, 2=tabla de líneas, 3=pagos | viewport: 1280x800 -->
![Detalle de una venta con líneas y pagos](img/panel-venta-detalle.png)

1. **Encabezado:** número de la venta y su estado.
2. **Líneas:** productos, cantidades y precios.
3. **Pagos:** cómo se cobró (efectivo, QR o mixto).

::: bueno-saber
- Una venta anulada se conserva, marcada "Anulada", con su motivo.
- Las ventas a crédito salen marcadas "Crédito" y las que completaron una reserva, "Reserva". Esas no se anulan ni se
  devuelven desde el sistema; el detalle lo explica.
- Las devoluciones aparecen en el detalle de la venta.
:::

### Revisar los créditos

Para qué sirve: saber cuánto se debe y qué cuotas están atrasadas. Solo en tienda y frial.

1. Pulse "Créditos" en el menú.
2. Mire "Saldo por cliente" y "Cuotas vencidas".
3. Pulse una cuenta para ver su detalle.

<!-- captura: panel-creditos | /panel/creditos de la tienda con un cliente con saldo y una cuota vencida | marcas: 1=enlace "Créditos" del menú, 2=tablas "Saldo por cliente" y "Cuotas vencidas", 3=primera cuenta de "Saldo por cliente" | viewport: 1280x800 -->
![Créditos con saldo por cliente y cuotas vencidas](img/panel-creditos.png)

::: bueno-saber
- El interés de las cuotas no se suma al total de la venta ni a los reportes de ventas: figura solo en las cuotas.
- Por ahora el interés se calcula sobre el saldo, con cuota fija; está por confirmar con el dueño.
- Usted no cobra cuotas ni crea créditos: eso lo hacen el vendedor, el encargado o el dueño.
:::

## Inventario y kardex

### Ver el stock

1. Pulse "Inventario" en el menú.
2. Escriba en la búsqueda el nombre o el código. La búsqueda no distingue tildes.
3. Mire el stock por ubicación.

En el frial, "Vencimientos" muestra los lotes por vencer. Usted solo consulta: las entradas, salidas, traslados y conteos
los registra el encargado o el dueño.

### Ver el kardex de un producto

Para qué sirve: seguir todos los movimientos de un producto.

1. Pulse "Inventario" en el menú.
2. Busque el producto y ábralo.
3. Elija una "Ubicación" si hace falta.
4. Pulse "Descargar Excel" para guardar los movimientos.

<!-- captura: panel-kardex | /panel/inventario/<productoId> de un producto de la tienda con entradas y ventas, ubicación "Todas" | marcas: 1=enlace "Inventario" del menú, 3=selector "Ubicación", 4=botón "Descargar Excel" | viewport: 1280x800 -->
![Kardex de un producto con sus movimientos](img/panel-kardex.png)

El kardex muestra "Fecha", "Movimiento", "Ubicación", "Cantidad", "Usuario" y "Motivo y referencia". La referencia es el
documento de origen, por ejemplo "Ref.: Venta C1-000012".

::: bueno-saber
- El kardex no se edita ni se borra. Un error se corrige con otro movimiento que lo compense.
- El stock siempre es la suma de los movimientos.
- El Excel del kardex baja hasta 5.000 movimientos. Si hay más, filtre por ubicación.
:::

## Reconciliar ventas y cobros por QR

Para qué sirve: cerrar las revisiones de ventas hechas sin conexión, que el sistema acepta marcadas porque no puede
verificar su precio ni su descuento.

1. Pulse "Reconciliación" en el menú, o el botón "Reconciliar" del Inicio.
2. Lea cada venta de "Ventas a revisar" y su motivo, por ejemplo "Descuento sobre el tope" o "Sin cliente registrado".
3. Si la venta está bien, pulse "Marcar revisada".
4. Si hay un cobro por QR pendiente, verifique el pago en la cuenta del negocio.
5. Pulse "QR cobrado" si el pago llegó, o "QR no llegó" si no llegó, y confirme.

<!-- captura: panel-reconciliacion | /panel/reconciliacion con una venta sin conexión con motivo "Descuento sobre el tope" y un QR pendiente | marcas: 1=enlace "Reconciliación" del menú, 2=sección "Ventas a revisar", 3=botón "Marcar revisada", 5=botones "QR cobrado" y "QR no llegó" | viewport: 1280x800 -->
![Reconciliación con una venta por revisar y un QR pendiente](img/panel-reconciliacion.png)

La pantalla también lista "Caja por revisar" y el "Stock negativo" por ubicación.

::: bueno-saber
- "Marcar revisada" deja registrado quién revisó la venta y cuándo.
- "QR no llegó" marca el pago como rechazado y deja de contarlo como QR de la caja. La venta sigue completada: anularla o
  devolverla es decisión del encargado o del dueño.
:::

::: cuidado
Pulse "QR cobrado" solo después de ver el pago en la cuenta del negocio. Un QR confirmado así no se puede volver a marcar
como no llegó.
:::

::: si-falla
Si "Reconciliación" no carga o el Inicio dice "No se pudo comprobar", revise su conexión y recargue. Si sigue, avise al
soporte.
:::

## Preguntas frecuentes

**¿Por qué "Ventas" y "Caja" no dan lo mismo?** "Ventas" cuenta lo vendido y "Caja" lo cobrado. Anticipos, cuotas e
interés entran solo en "Caja".

**¿Por qué una caja no aparece en "Hoy"?** El reporte "Caja" cuenta por el día de apertura. Una caja abierta ayer y todavía
abierta sale en el día de ayer. Mírela en "Cajas abiertas" del Inicio o incluya ese día en el rango.

**¿Por qué una venta sale en otro día del que se cobró?** Una venta hecha sin conexión cuenta el día en que llegó al
servidor, no el día en que se cobró.

**¿Por qué falta la ganancia de algunas ventas?** Esos productos no tienen costo cargado. El reporte lo avisa y la ganancia
está incompleta. Pida al encargado o al dueño que cargue el costo.

**¿Puedo corregir una venta o el stock?** No. Pida al dueño o al encargado que anule, devuelva o ajuste. El kardex se
corrige con un movimiento que compensa, nunca borrando.

**¿Hay un reporte de los tres negocios juntos?** No. Se saca un reporte por negocio, cambiando de negocio.

## Si aparece este mensaje

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| "No tienes permiso para esta operación. Pídele a un encargado que la haga." | Intentó una acción que el contador no tiene | Pídala al dueño o al encargado |
| "No tienes permiso para hacer esto." | Igual, en pantallas de administración | Pídala al dueño o al encargado |
| "Sin conexión con el servidor. Revisa la red y vuelve a intentar." | No hay internet | Revise la red y repita |
| "Esta operación necesita conexión. Revisa la red y vuelve a intentar." | La acción exige internet | Revise la red y repita |
| "El reporte tiene demasiadas filas. Acota el rango de fechas." | El reporte pasa de 5.000 filas | Elija menos días o un filtro |
| "El rango de fechas o los filtros no son válidos." | Fechas al revés o más de 366 días | Corrija "Desde" y "Hasta" |
| "Algún filtro de la dirección no era válido y se ignoró." | Se abrió un enlace con un filtro inválido | Revise los filtros y pulse "Aplicar" |
| "No se pudo generar el archivo. Intenta de nuevo." | Falló la descarga a Excel | Pulse "Descargar Excel" otra vez |
| "No se pudo completar la operación. Intenta de nuevo." | Falla no prevista | Repita. Si sigue, avise al soporte |
| "Tu sesión terminó. Vuelve a ingresar." | La sesión venció | Inicie sesión de nuevo |

## Palabras que usa el sistema

- **Arqueo:** comparación entre el efectivo que debería haber en la caja (esperado) y el que se contó.
- **Esperado:** efectivo inicial más lo cobrado, menos gastos, retiros y devoluciones.
- **Contado:** efectivo que el cajero contó al cerrar.
- **Diferencia:** contado menos esperado: "Sobrante" o "Faltante".
- **Caja (sesión):** período entre abrir y cerrar la caja de un equipo.
- **Kardex:** historial de movimientos de un producto. No se edita.
- **Reconciliación:** revisión de ventas hechas sin conexión y de cobros por QR pendientes.
- **Reserva:** producto apartado con un anticipo.
- **Crédito:** venta con cuotas. "Cuotas vencidas" son las que pasaron su fecha sin pagarse.
- **Neto:** vendido menos devuelto.
- **Utilidad o ganancia:** neto menos el costo de lo vendido.
