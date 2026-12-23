# Manual del encargado y del dueño

Este manual es para el dueño y para el encargado de cada negocio (tienda, frial de carnes al vacío y lavandería). Explica
el panel de administración: ventas, cajas, inventario, compras, créditos, reportes y, solo para el dueño, el personal y
la configuración.

Con este manual va a poder revisar el día del negocio, corregir errores de venta, cargar mercadería, fijar precios y
llevar los créditos. Está ordenado por frecuencia: primero lo de todos los días, luego lo semanal, luego lo que se hace
cuando hace falta y al final lo exclusivo del dueño.

Cómo leerlo: los textos entre comillas ("así") son los que aparecen en pantalla; los nombres entre comillas angulares (por
ejemplo, «Cajas y arqueos») son otras secciones de este manual. Cada tarea dice para qué sirve, da los pasos numerados y,
cuando hace falta, tiene hasta tres cajas: **Bueno saber** (reglas útiles), **Cuidado** (lo que no se puede deshacer) y **Si algo sale mal**. En las capturas con
pasos, cada número señala lo que se toca o se mira en el paso con ese número; los pasos sin número en la captura ocurren
en otra pantalla.

## Su día en 5 pasos

1. **Entre al panel y mire el negocio activo.** Todo lo que haga vale solo para ese negocio (ver «Conozca el panel»).
2. **Revise "Inicio".** Mire "Por atender" y "Cajas abiertas" (ver «Revisar Inicio y "Por atender"»).
3. **Resuelva lo pendiente.** Ventas sin conexión por revisar, QR por confirmar, ventas rechazadas (ver «Reconciliación de
   ventas sin conexión» y «Descartar una venta rechazada»).
4. **Atienda lo que llegó.** Mercadería (ver «Entrada de mercadería»), compras (ver «Compras y proveedores»), cuotas
   vencidas (ver «Créditos (tienda y frial)»).
5. **Al cierre, revise las cajas.** Mire el arqueo de cada caja cerrada (ver «Cajas y arqueos»).

## Conozca el panel

### Entrar y salir

Abra la dirección del sistema en el navegador: Chrome o Edge (en el celular, Chrome en Android o Safari en iPhone).
Firefox no está soportado. Luego:

1. Escriba el "Correo".
2. Escriba la "Contraseña".
3. Pulse "Ingresar". Se abre el panel de administración.

<!-- captura: login | /login sin sesión, campos vacíos | marcas: 1=campo "Correo", 2=campo "Contraseña", 3=botón "Ingresar" | viewport: 1280x800 -->
![Pantalla de ingreso con Correo, Contraseña e Ingresar](img/login.png)

::: bueno-saber
- Cada persona tiene una sola cuenta. La contraseña inicial se la entrega el dueño en persona; nadie puede crearse una
  cuenta solo.
- Para cambiar su propia contraseña pulse "Cambiar contraseña" (al pie del menú, junto a "Cerrar sesión"). Escriba la
  "Contraseña actual", la "Contraseña nueva" (8 o más caracteres, con letras y números) y "Repite la contraseña nueva".
  Hace falta conexión.
- Si alguien olvida su contraseña, el dueño la restablece (ver «Usuarios»).
- Para salir pulse "Cerrar sesión". Necesita conexión a internet.
:::

### El negocio activo

Una misma persona puede tener un rol distinto en cada negocio (por ejemplo, encargado en la tienda y dueño en el frial). El
panel muestra solo los datos del negocio elegido. Para cambiar de negocio, pulse el recuadro con el nombre del negocio, arriba del
menú, y elija otro. Este manual lo llama el negocio activo.

::: cuidado
Productos, precios, inventario y reportes valen solo para el negocio activo. Antes de cargar algo, mire cuál es.
:::

### El tablero de Inicio

<!-- captura: panel-inicio | /panel, dueño, negocio tienda, con una venta hoy, una caja abierta, un producto bajo el mínimo y un aviso en "Por atender" | marcas: 1=botones de acciones frecuentes ("Abrir punto de venta"), 2=bloque "Ventas de hoy", 3=bloque "Por atender", 4=bloque "Cajas abiertas", 5=bloque "Créditos y pagos", 6=bloque "Stock bajo", 7=menú lateral, 8=recuadro con el nombre del negocio, arriba del menú | viewport: 1280x800 -->
![Inicio del panel de la tienda con el tablero](img/panel-inicio.png)

Los números de la captura:

1. **Acciones frecuentes:** "Abrir punto de venta", "Nueva compra", "Entrada de inventario" y "Ver reportes". Cada botón aparece
   solo si su rol puede hacer eso.
2. **"Ventas de hoy":** total vendido hoy, comparado con "Ayer, día completo", la cantidad de ventas y un gráfico de los últimos 7 días.
3. **"Por atender":** lo que espera una decisión suya.
4. **"Cajas abiertas":** las cajas que están abiertas ahora.
5. **"Créditos y pagos":** cuotas vencidas, reservas activas y deuda con proveedores.
6. **"Stock bajo":** productos por debajo de su mínimo.
7. **Menú lateral:** todas las pantallas, en cinco grupos.
8. **Negocio activo:** el negocio que está mirando. Si trabaja en más de uno, se cambia aquí.

### El menú lateral

Las pantallas están a la izquierda, en cinco grupos. "Inicio" va suelto, arriba. Si no ve una pantalla, es porque su rol no
tiene permiso. En el celular el menú se abre con el botón de menú (tres rayas).

| Grupo | Pantallas |
|---|---|
| Ventas | "Ventas", "Reconciliación", "Clientes", "Descuento" y, en lavandería, "Órdenes" |
| Inventario | "Productos", "Inventario", "Precios" |
| Compras | "Compras", "Proveedores" |
| Dinero | "Cajas", "Créditos" (tienda y frial), "Tipo de cambio", "Reportes" |
| Configuración | "Usuarios", "Dispositivos", "Datos del negocio" |

Más abajo del menú están "Punto de venta", "Cambiar contraseña" y "Cerrar sesión".

### Qué ve cada persona

| Pantalla | Dueño | Encargado | Contador |
|---|---|---|---|
| Productos, Precios, Tipo de cambio | Sí | Sí | Solo ve "Productos", sin editar |
| Inventario | Sí | Sí | Solo ve |
| Ventas: ver el detalle | Sí | Sí | Sí |
| Ventas: anular y devolver (no aplica a ventas a crédito ni de reserva) | Sí | Sí | No |
| Reconciliación, Cajas, Reportes | Sí | Sí | Sí |
| Costos y ganancia | Sí | Sí | Sí |
| Clientes | Sí | Sí | No |
| Proveedores y Compras (incluye anular una compra o el último pago) | Sí | Sí | No |
| Créditos (tienda y frial) | Sí | Sí | Solo ve |
| Órdenes (lavandería) | Sí | Sí | Solo ve |
| Usuarios, Dispositivos, Descuento, Datos del negocio | Sí | Solo en lavandería | No |
| Gestionar a los encargados (crear, cambiar rol, quitar, desactivar, restablecer contraseña) | Sí | No | No |

::: bueno-saber
- En lavandería el encargado ve "Usuarios" y gestiona al resto del personal, pero no a otros encargados: eso es solo del
  dueño.
- El vendedor y el empleado no entran al panel: trabajan en el punto de venta.
- Los cambios de productos, precios, usuarios y permisos quedan registrados (quién, cuándo, antes y después). Por ahora no
  hay una pantalla para mirarlos.
:::

## Todos los días

### Revisar Inicio y "Por atender"

**Para qué sirve:** ver de un vistazo cómo va el día y qué espera una decisión suya.

1. Abra "Inicio".
2. Mire "Por atender". Cada aviso tiene una línea de detalle y un botón que lleva a resolverlo:
   - "N ventas por revisar" o "N movimientos de caja por revisar" (botones "Reconciliar" y "Revisar"; ver «Reconciliación de
     ventas sin conexión»).
   - "N lotes vencen en 7 días o menos", en el frial (botón "Ver lotes"; ver «Vencimientos (frial)»).
   - "N órdenes sin recoger", en la lavandería: las listas hace más de 30 días (botón "Ver órdenes").
3. Mire "Cajas abiertas": "Equipo", "Cajero", "Desde" (hora de apertura) y "Cobrado en ventas". "Ver cajas" lleva a "Cajas".
4. Mire "Créditos y pagos": "Cuotas vencidas" (el monto sale en rojo), "Reservas activas" y "Por pagar a proveedores".
5. Mire "Stock bajo" ("Producto", "Hay" y "Mínimo") y "Más vendidos de la semana" (los 5 de los últimos 7 días).

<!-- captura: panel-inicio-lavanderia | /panel, encargado, negocio lavandería, con órdenes listas, una caja abierta | marcas: 1=bloque "Por atender", 2=bloque "Órdenes listas", 3=bloque "Cajas abiertas", 4=bloque "Pagos a proveedores" | viewport: 1280x800 -->
![Inicio del panel de la lavandería: órdenes listas, cajas abiertas y pagos a proveedores](img/panel-inicio-lavanderia.png)

En la lavandería, "Inicio" se ve así. Los números de la captura:

1. "Por atender": avisos de la lavandería.
2. "Órdenes listas": ropa terminada que el cliente aún no retira.
3. "Cajas abiertas".
4. "Pagos a proveedores".

::: bueno-saber
- Si hay más de un aviso del mismo tipo, la línea de detalle muestra el primero y agrega "y N más".
- Sin pendientes, "Por atender" dice "Nada por atender". Cuando hay algo, el bloque se ve en color ámbar.
- Si el sistema no puede comprobar algo, lo dice ("No se pudo comprobar…") y el botón "Abrir" lleva a esa pantalla para mirarlo ahí.
- "Utilidad de hoy" aparece solo para quien ve costos, y solo si el sistema conoce el costo de lo vendido.
- "Lotes por vencer" es solo del frial. "Órdenes listas" ("Listas para recoger" y "Sin recoger hace más de 30 días") es solo de
  la lavandería; si hay alguna sin recoger hace más de 30 días, el número sale en rojo. En la lavandería no hay créditos ni
  reservas: el bloque se llama "Pagos a proveedores". "Más vendidos de la semana" no aparece allí.
- Un bloque que no puede cargarse muestra su propio aviso de error y no impide ver los demás.
:::

### Cajas y arqueos

**Para qué sirve:** comprobar que el dinero de cada caja cuadra con lo vendido.

1. Abra "Cajas". Verá las sesiones de caja, de la más reciente a la más antigua.
2. Entre a la sesión que quiere revisar.
3. Mire "Apertura" y "Cierre" (quién y cuándo).
4. Mire el "Arqueo": "Efectivo inicial", "Ventas en efectivo", "Ingresos", "Gastos", "Retiros", "Devoluciones en efectivo" y, si hay,
   "Anticipos de reservas en efectivo" y "Cuotas de crédito en efectivo".
5. Compare "Esperado" (en una caja cerrada, "Esperado al cierre"), "Contado" y "Diferencia".
6. Mire "QR (cobrado menos devuelto)", "Movimientos" y, al final, "Ventas" (las de esa caja).

<!-- captura: panel-caja-detalle-encargado | /panel/cajas/[id], dueño, una caja ya cerrada con ventas en efectivo y QR, un gasto y una diferencia | marcas: 3="Apertura" y "Cierre", 4=bloque "Arqueo", 5="Esperado al cierre", "Contado" y "Diferencia", 6="QR (cobrado menos devuelto)", "Movimientos" y "Ventas" | viewport: 1280x800 -->
![Detalle de una caja cerrada con su arqueo](img/panel-caja-detalle-encargado.png)

::: bueno-saber
- "Esperado" es el efectivo que debería haber: lo inicial, más ventas en efectivo, ingresos, anticipos de reserva y cuotas de
  crédito cobradas en efectivo, menos gastos, retiros y devoluciones en efectivo. Una venta anulada sale del esperado.
- "Contado" y "Diferencia" aparecen cuando el cajero cierra la caja. El cajero hace un arqueo ciego: no ve el esperado
  mientras la caja está abierta. En el panel, el esperado de una caja abierta es el de ese momento.
- La diferencia sale como "Sin diferencia", "Sobrante" o "Faltante". En la lista de cajas, sale en rojo si falta dinero y en
  ámbar si sobra.
- Ver el esperado y el desglose exige poder ver reportes (dueño, encargado y contador).
- "Ventas" muestra las 200 más recientes con el aviso "Mostrando N de M"; los totales no salen de esa lista cortada.
- Los pagos a proveedor no pasan por la caja del punto de venta. Si se pagó con plata del cajón, pida al cajero registrar
  además un "Gasto" de caja.
- Los gastos y retiros mayores al efectivo de la caja se rechazan cuando se hacen con conexión. Si se hicieron sin conexión se
  aceptan y quedan para revisar, porque el dinero ya salió.
:::

::: cuidado
Cerrar la caja es definitivo: no se edita.
:::

**Ventas que llegan después del cierre.** Si la caja de un equipo se cerró y después llegan ventas hechas sin conexión en ese
horario (hasta 30 días después), se aceptan y quedan marcadas con "Enviada después de que se cerró la caja". Usted puede
anularlas sin el plazo de 24 horas; anularlas no mueve efectivo. Fuera de ese rango se rechazan. En el detalle de esa caja el
arqueo del cierre no cambia: aparece un aviso ("Después del cierre llegaron...") y una línea aparte, "Esperado con lo que
llegó después". "Esperado al cierre", "Contado" y "Diferencia" siguen siendo los del cierre.

**Cuotas de crédito en negativo.** "Cuotas de crédito en efectivo" puede salir en negativo. Pasa cuando se anuló un pago de
cuota y el efectivo se devolvió desde esa caja: el reverso resta, y esa caja no necesariamente es la que cobró la cuota.

**Cierre con ventas rechazadas.** Un equipo puede cerrar su caja aunque tenga ventas o movimientos rechazados: no bloquean el
cierre. El cajero ve "Hay N operaciones rechazadas sin resolver". El esperado no cuenta esas ventas, pero el cliente ya pagó:
el efectivo cobrado aparece como diferencia en el cierre hasta que se reintenten o se descarten (ver «Descartar una
venta rechazada»). Lo que sí bloquea el cierre son las operaciones sin enviar, una apertura de caja rechazada y los cobros
sin confirmar de ese equipo.

### Ventas: ver, anular y devolver

**Para qué sirve:** consultar una venta y corregirla si hubo un error.

"Ventas" lista las ventas del negocio, de la más reciente a la más antigua. Se filtra por "Número" (por ejemplo C1-000123),
"Estado" ("Completada" o "Anulada"), "Equipo", "Desde" y "Hasta". Entrar a una venta muestra sus líneas, pagos y devoluciones.
"Completada" sale en verde y "Anulada" en rojo. Una venta a crédito sale marcada "Crédito" y una que completó una reserva,
"Reserva".

<!-- captura: panel-venta-detalle-encargado | /panel/ventas/[id], dueño, una venta en efectivo de una caja ya cerrada | marcas: 1=estado de la venta, 2=líneas de la venta, 3=pagos, 4=explicación de que se debe usar una devolución | viewport: 1280x800 -->
![Detalle de una venta ya cerrada: la pantalla explica que no se puede anular y que hay que usar una devolución](img/panel-venta-detalle-encargado.png)

Los números de la captura:

1. Estado de la venta.
2. Líneas de la venta.
3. Pagos.
4. Explicación de por qué no se puede anular y que hay que usar una devolución.

::: bueno-saber
- Quien vende en el punto de venta (vendedor o empleado) no anula ni devuelve, ni siquiera dentro de las primeras 24 horas. Lo hacen
  el encargado o el dueño.
- En una venta a crédito o de reserva no hay "Anular venta" ni "Devolver": aparece una explicación y, en las de crédito, el
  enlace "Ver pagos del crédito" (si su rol ve "Créditos").
:::

#### Anular una venta

**Para qué sirve:** borrar el efecto de una venta completa hecha por error. Devuelve el stock, quita la venta del efectivo
esperado de su caja y la deja marcada como "Anulada" (no se elimina).

1. Abra "Ventas" y entre a la venta.
2. Escriba el "Motivo de la anulación" (hasta 200 caracteres). Es obligatorio.
3. Pulse "Anular venta".
4. Confirme en "¿Anular la venta …?".

::: cuidado
Anular no se puede deshacer.
:::

::: bueno-saber
- Necesita conexión a internet.
- Solo se puede anular si la caja de esa venta sigue abierta. Con la caja cerrada la pantalla dice "La caja de esta venta ya se
  cerró: no se puede anular. Usa una devolución."
- No se puede anular una venta que ya tiene devoluciones: se devuelve lo que falta.
- Pasadas 24 horas de la venta, anular o devolver exige además el permiso de devolución fuera de plazo (dueño y encargado).
- Una venta a crédito y una que completó una reserva no se anulan ni se devuelven desde el sistema: el dinero repartido en
  cuotas o aplicado a la reserva no tiene reverso automático. Hable con el dueño antes de aceptar un reclamo de esa clase.
  Lo único que se revierte es el último pago de una cuota (ver «Créditos (tienda y frial)»). Una venta a crédito o de reserva hecha por error no
  tiene reverso: por eso el punto de venta pide revisar bien antes de cobrar.
- Una orden de lavandería se anula desde la orden (ver «Órdenes de lavandería»).
:::

#### Devolver una venta

**Para qué sirve:** corregir una venta cuya caja ya cerró, devolver solo una parte, o cuando pasó un tiempo.

1. Abra "Ventas", entre a la venta y baje hasta la sección "Devolver".
2. Junto a cada producto, escriba la cantidad que se devuelve. Debajo del nombre dice cuánto se vendió y cuánto queda por
   devolver.
3. En "Caja que devuelve", elija la caja abierta de la que sale el dinero.
4. En "Medio preferido", elija "Efectivo" o "QR". El sistema reparte según lo cobrado: lo pagado por QR vuelve por QR.
5. Escriba el "Motivo de la devolución" y pulse "Devolver".

<!-- captura: panel-venta-devolver | /panel/ventas/[id], dueño, sección "Devolver" a la vista con su formulario, venta con 2 líneas, una caja abierta | marcas: 1=sección "Devolver", 2=lista de productos con su cantidad a devolver, 3="Caja que devuelve", 4="Medio preferido", 5="Motivo de la devolución" y botón "Devolver" | viewport: 1280x800 -->
![Formulario de devolución de una venta](img/panel-venta-devolver.png)

::: cuidado
"Devolver" no pide una segunda confirmación: al pulsar, la devolución se registra. Revise las cantidades antes.
:::

::: bueno-saber
- Hace falta una caja abierta en algún equipo: el dinero sale de ahí. Si no hay ninguna, la pantalla lo dice.
- La devolución puede ser parcial. Nunca puede superar lo vendido menos lo ya devuelto. Una venta anulada no admite devolución.
- Una devolución en efectivo sale del cajón. Si la caja no tiene efectivo, reponga con un ingreso o use otra caja.
- El stock vuelve por el kardex.
- Una venta pagada por QR devuelta no saca efectivo del cajón. Si el QR de la venta fue rechazado, solo se devuelve lo que se
  cobró de verdad.
:::

#### Descartar una venta rechazada

**Para qué sirve:** resolver una venta que el punto de venta no pudo enviar. Si el punto de venta avisa "N operaciones
rechazadas al enviar" (o "1 operación rechazada al enviar"), el cliente ya pagó. El vendedor llama al encargado o al dueño.

1. En el aviso, mire cada fila: tiene "Reintentar" y "Descartar".
2. Pruebe primero "Reintentar".
3. Si no hay forma de registrarla, pulse "Descartar" y escriba DESCARTAR para confirmar.

::: cuidado
Descartar no se deshace. Exige el permiso de devolución fuera de plazo (dueño y encargado). Quien no lo tiene ve "Para
descartar una operación rechazada avisa al encargado."
:::

::: bueno-saber
- Pasados 30 días del cierre de la caja de esa venta, solo se puede descartar.
- Mientras no la resuelva, el efectivo de esa venta aparece como diferencia en el cierre de caja.
:::

### Reconciliación de ventas sin conexión

**Para qué sirve:** el punto de venta sigue vendiendo aunque se corte internet; esas ventas se envían solas al volver la
conexión. "Reconciliación" le muestra lo que hay que mirar. Hace falta poder ver reportes.

<!-- captura: panel-reconciliacion-encargado | /panel/reconciliacion, dueño, con una venta "Sin conexión" por revisar, un QR pendiente, un movimiento de caja por revisar y un producto con stock negativo | marcas: 1=bloque "Ventas a revisar", 2=botón "Marcar revisada", 3=bloque "QR pendiente", 4=botones "QR cobrado" y "QR no llegó", 5=bloque "Caja por revisar", 6=bloque "Stock negativo" | viewport: 1280x800 -->
![Reconciliación con ventas por revisar, caja por revisar y stock negativo](img/panel-reconciliacion-encargado.png)

Los números de la captura:

1. Bloque "Ventas a revisar".
2. Botón "Marcar revisada".
3. Bloque "QR pendiente".
4. Botones "QR cobrado" y "QR no llegó".
5. Bloque "Caja por revisar".
6. Bloque "Stock negativo".

**Ventas a revisar.** Cada venta dice "Sin conexión" y el motivo de revisión:

- "Producto inactivo al enviarse"
- "Producto sin precio de lista"
- "Descuento sin permiso de quien vendió"
- "Descuento sobre el tope"
- "Número cambiado al enviarse"
- "Enviada desde otra cuenta"
- "Sin cliente registrado"
- "Enviada después de que se cerró la caja"

1. Abra "Reconciliación".
2. Revise cada venta marcada y su motivo.
3. Pulse "Marcar revisada" para cerrar el caso.

**QR pendiente.** Una venta sin conexión pagada por QR queda "pendiente de verificar". Mire su cuenta del banco:

1. Si el dinero llegó, pulse "QR cobrado".
2. Si no llegó, pulse "QR no llegó" y confirme. Ese pago se marca como rechazado y deja de contar en el QR de la caja. La
   venta sigue completada: anúlela o devuélvala si corresponde.

::: cuidado
Un QR confirmado en el mostrador (venta con conexión, anticipo de reserva o cuota de crédito) no se puede marcar como
rechazado después. Verifique el QR en el celular antes de que el cajero lo confirme.
:::

**Caja por revisar.** Son movimientos de caja aceptados con una marca (por ejemplo, hechos por alguien sin permiso de caja, con
hora de más de 30 días atrás, o por encima del efectivo disponible). Revise y pulse "Marcar revisado".

**Stock negativo.** Lista los productos con stock negativo por ubicación. Corrija con un ajuste o un conteo. "Ver todo en
Inventario" abre el inventario completo.

::: bueno-saber
- Sin conexión el sistema no puede verificar el precio ni el descuento. Acepta la venta y la deja marcada, porque el dinero ya
  se cobró.
- Si cambia el número de una nota al enviarse, la nota impresa conserva su número original y el sistema guarda ambos.
- Cada equipo solo ve sus propias ventas pendientes.
- Un equipo sin conexión deja de vender a las 72 horas sin hablar con el servidor, hasta que se conecte e inicie sesión. Las
  ventas pendientes no se pierden.
- Si el navegador de un equipo borra sus datos, se pierden las ventas sin enviar. Antes de limpiar un equipo, cierre la caja y
  verifique que no quede el aviso de ventas sin enviar.
- Quien tiene cuenta de vendedor y conocimientos técnicos podría enviar ventas "sin conexión" por debajo del piso de precio o
  por encima del tope de descuento. No se puede impedir, pero queda marcado aquí: conviene revisar esta pantalla seguido.
:::

### Órdenes de lavandería

**Para qué sirve:** consultar las órdenes de la lavandería y anularlas si hace falta. Solo aparece en el negocio lavandería.

1. Abra "Órdenes". Se listan de la más reciente a la más antigua.
2. Filtre por "Número o cliente" y por "Estado" ("Activas" o "Sin recoger (más de 30 días)").
3. Entre a una orden: muestra "Estado", "Cliente", "Prendas", "Casillero", "Fecha prometida", quién la recibió, quién la retiró
   (con boleta o con carnet) y su "Historial". "Ver venta" abre la venta asociada.

<!-- captura: panel-ordenes | /panel/ordenes, encargado, negocio lavandería, con órdenes en distintos estados | marcas: 2=campo "Número o cliente" y filtro "Estado", 3=lista de órdenes | viewport: 1280x800 -->
![Lista de órdenes de lavandería en el panel](img/panel-ordenes.png)

Para anular una orden:

1. Entre a la orden.
2. Pulse "Anular orden".
3. Escriba el "Motivo de la anulación" (hasta 200 caracteres) y confirme.

::: bueno-saber
- Los estados son "Recibida", "En lavado", "Lista" y "Entregada" (más "Cancelada"). Los cambia el empleado desde el punto de
  venta, con conexión. Se puede volver un paso atrás; otros saltos se rechazan.
- Anular necesita permiso de anular (dueño y encargado). Si la caja de la orden sigue abierta, se devuelve el efectivo. Si ya
  cerró, no se toca el dinero: la pantalla dice "La caja de esa orden ya cerró: si corresponde, registra una devolución en
  Ventas."
- Una orden ya entregada no se anula: su pantalla no tiene "Anular orden". Si hace falta devolver dinero, use "Devolver" en la
  venta (ver «Devolver una venta»).
- El cobro es el total al recibir la ropa (efectivo, QR o mixto). No hay saldos por cobrar en lavandería. Solo se cobra en Bs.
  Por ahora es así; está por confirmar con el dueño.
- Por número de boleta la búsqueda funciona sin más; por nombre de cliente todavía distingue tildes ("Maria" no encuentra
  "María").
- La lista se pasa de página con "Siguientes". Si una orden cambia de estado mientras se pasa de página, puede saltarse en
  la lista: si falta una, vuelva a "Volver al inicio".
- "Sin recoger" lista las órdenes listas hace más de 30 días. Es un aviso: qué hacer con la ropa lo decide una persona.
- Una orden creada sin conexión lleva el cliente escrito a mano y queda marcada "Sin cliente registrado" en Reconciliación.
- Los precios por servicio (normal y express, por kilo o por pieza) los carga el negocio. Los valores supuestos por ahora (kilo
  de lavado, prendas, planchado, recargo express, cobro mínimo) están por confirmar con el dueño. Si una prenda se daña o
  se pierde, se anota en la nota de la orden (también por confirmar).
:::

### Cobros y créditos

El cobro de cuotas se hace en el punto de venta (ver «En el punto de venta»). En el panel se consultan las cuentas por
cobrar, se cargan saldos antiguos y se fijan los parámetros: todo está en «Créditos (tienda y frial)», en el capítulo «Cuando hace falta». Las cuotas
vencidas también salen en "Créditos y pagos" de Inicio.

## Cada semana

### Entrada de mercadería

**Para qué sirve:** sumar al inventario lo que llegó, sin una compra con proveedor. Si la mercadería viene de un proveedor y
quiere dejar registrada la deuda o el pago, use «Compras y proveedores».

1. Abra "Inventario" y pulse "Entrada".
2. Busque el producto escribiendo o escaneando ("Código, código de barras o nombre").
3. Elija la "Ubicación" y escriba la "Cantidad".
4. Escriba el "Costo unitario en Bs (opcional)".
5. En el frial, llene "Lote (opcional)" y "Vence (opcional)".
6. Escriba el "Motivo (opcional)" y pulse "Registrar entrada".

<!-- captura: panel-inventario-entrada | /panel/inventario/entrada, encargado, tienda, un producto elegido con cantidad y costo escritos | marcas: 2=buscador "Código, código de barras o nombre", 3="Ubicación" y "Cantidad", 4="Costo unitario en Bs (opcional)", 6="Motivo (opcional)" y botón "Registrar entrada" | viewport: 1280x800 -->
![Formulario de entrada de mercadería](img/panel-inventario-entrada.png)

::: bueno-saber
- Si llena el costo, el costo promedio del producto se recalcula. Si lo deja vacío, no cambia. Un producto sin costo cargado no
  suma ganancia en los reportes.
- En el frial, si llena el lote llene también el vencimiento. El lote lleva hasta 40 caracteres y el vencimiento no puede ser
  una fecha pasada. Una entrada ya registrada sin lote no admite lote después.
- El saldo de un lote es una estimación (el más viejo sale primero): no se descuenta en cada venta, porque el cajero no elige
  el lote al vender. Una entrada sin lote desplaza a los lotes viejos en esa cuenta.
- Los productos con número de serie no cargan las series en la entrada: se cargan aparte, desde el kardex del producto con
  "Registrar series" (una serie por línea; no pueden superar el stock de la ubicación).
- Por ahora los dos depósitos cuentan como uno solo; está por confirmar con el dueño.
:::

### Compras y proveedores

**Para qué sirve:** registrar lo que compra al proveedor. Cada compra suma stock y recalcula el costo promedio. Hay compras
en los tres negocios; en la lavandería, por ejemplo, de insumos.

#### Registrar una compra

1. Abra "Compras" y pulse "Nueva compra".
2. Elija el "Proveedor" y la "Ubicación de entrada".
3. Elija la "Condición": "Al contado (se paga ahora)" o "A crédito (queda deuda)".
4. Si es al contado, elija el "Medio de pago".
5. Agregue los productos: busque el producto y escriba "Cantidad" y "Costo unitario (Bs)". "Agregar producto" suma otra línea;
   la X de una línea la saca.
6. Pulse "Registrar compra".

<!-- captura: panel-compra-nueva | /panel/compras/nueva, encargado, tienda, proveedor elegido, condición "Al contado", una línea con producto, cantidad y costo | marcas: 2="Proveedor" y "Ubicación de entrada", 3="Condición", 4="Medio de pago", 5=línea de producto (Cantidad y Costo unitario), 6=botón "Registrar compra" | viewport: 1280x800 -->
![Formulario de nueva compra](img/panel-compra-nueva.png)

::: bueno-saber
- No repita un producto: súmelo en una sola línea.
- En el frial, cada línea pide además el "Lote" (hasta 40 caracteres) y "Vence" (una fecha que no sea pasada): sin ellos no se
  registra. En tienda y lavandería esos campos no existen.
- Una compra al contado registra el pago por el total en el mismo momento. Una compra a crédito sube la deuda del proveedor;
  se paga después desde "Proveedores".
- Los totales y costos de las compras solo se ven con permiso de costos; la deuda por proveedor la ve quien gestiona compras
  (dueño y encargado).
:::

#### Anular una compra

**Para qué sirve:** deshacer una compra que se registró mal. Necesita el permiso de anular (dueño y encargado).

1. En "Compras", pulse "Anular compra" en la fila de la compra.
2. Escriba el "Motivo" (hasta 200 caracteres).
3. Pulse "Anular compra" en el diálogo. La compra sigue en la lista, marcada "Anulada".

Qué pasa:

- El stock que entró se descuenta, con un movimiento propio en el kardex; la entrada original queda.
- El costo promedio de los productos se corrige. Si después de la compra hubo ventas o traslados, el nuevo costo promedio es
  una aproximación.
- Una compra al contado también revierte su pago. Una compra a crédito baja la deuda del proveedor.
- En el frial, el lote de esa compra deja de aparecer en "Vencimientos". El sistema revisa el stock total del producto, no el
  saldo del lote.

::: si-falla
No se puede anular si:

- Algún producto lleva número de serie: "Una compra de productos con serie no se puede anular." Corrija con una salida o ajuste.
- Ya no hay stock suficiente en esa ubicación porque parte se vendió o se movió: "Ya no hay stock suficiente en la ubicación
  para deshacer la compra: parte se vendió o se movió." Registre antes lo que corresponda.
- Tiene pagos al proveedor hechos a mano, o la deuda quedaría en negativo: "La compra tiene pagos al proveedor o la deuda
  quedaría en negativo. Anula primero el último pago del proveedor."
:::

#### Proveedores y pagos

"Proveedores" lista los proveedores del negocio con lo que se les debe. La deuda es la suma de sus compras menos la suma de
sus pagos.

<!-- captura: panel-proveedores | /panel/proveedores, encargado, tienda, 2 proveedores con deuda | marcas: 1=bloque "Nuevo proveedor", 2=columna "Deuda", 3=botón "Pagar", 4=botón "Editar", 5=botón "Anular último pago" | viewport: 1280x800 -->
![Lista de proveedores con su deuda](img/panel-proveedores.png)

Los números de la captura:

1. Bloque "Nuevo proveedor".
2. Deuda de cada proveedor.
3. Botón "Pagar".
4. Botón "Editar".
5. Botón "Anular último pago".

Para crear un proveedor: en el bloque "Nuevo proveedor", escriba "Nombre" y "Contacto" (persona, teléfono o correo) y pulse "Guardar
proveedor". El sistema no impide repetir nombres: revise antes de crear.

Para editarlo: pulse "Editar". Para dejar de ofrecerlo en las compras, desmarque "Activo (aparece al registrar compras)".

Para pagarle:

1. Pulse "Pagar" en la fila del proveedor. La pantalla muestra "Deuda actual".
2. Escriba el "Monto en Bs".
3. Elija el "Medio": "Efectivo", "QR" o "Transferencia".
4. Registre el pago.

::: bueno-saber
- Un pago no puede superar lo que se le debe: "El pago supera lo que se le debe al proveedor."
- Los pagos a proveedor no pasan por la caja del punto de venta. Si se pagó con plata del cajón, pida al cajero registrar además
  un "Gasto" de caja.
:::

#### Anular el último pago a un proveedor

1. En "Proveedores", pulse "Anular último pago" en la fila del proveedor (necesita el permiso de anular).
2. Revise el monto y la fecha del pago que muestra el diálogo.
3. Escriba el "Motivo" y pulse "Anular pago".

La deuda del proveedor sube ese monto; el pago no se borra, queda con su reverso.

::: bueno-saber
- Solo se anula el último pago: si hay uno más reciente, el sistema lo dice.
- El pago de una compra al contado no se anula aquí: se revierte anulando la compra.
:::

### Conteo físico

**Para qué sirve:** comparar lo que hay en el estante con lo que dice el sistema y corregir las diferencias.

1. Abra "Inventario" y pulse "Conteo".
2. Elija la "Ubicación a contar".
3. Busque productos y escriba lo contado (entero; con coma si es kilo).
4. Pulse "Revisar diferencias". La pantalla "Revisión del conteo" lista las diferencias ("Faltan" y "Sobran").
5. Escriba un "Motivo (opcional)" (si lo deja vacío queda "Conteo de inventario") y pulse "Confirmar conteo". Para corregir,
   "Volver a contar".

<!-- captura: panel-inventario-conteo | /panel/inventario/conteo, encargado, tienda, ubicación elegida, 3 productos con lo contado y diferencias | marcas: 2="Ubicación a contar", 3=campos de lo contado con "Sistema: N", 4=botón "Revisar diferencias" | viewport: 1280x800 -->
![Conteo físico de una ubicación](img/panel-inventario-conteo.png)

::: bueno-saber
- Los productos que no cuente no se tocan. Un conteo admite hasta 500 productos. Un producto desactivado con stock también se
  cuenta ("(inactivo)").
- Cada producto muestra "Sistema: N", por ejemplo "Sistema: 10 (3 reservadas)". Ese N ya incluye lo reservado: la mercadería
  reservada sigue en el estante, así que cuente todo lo que ve, reservado o no. Con "Sistema: 10 (3 reservadas)", si cuenta 10
  no hay diferencia; si cuenta 9, la diferencia es de 1 menos.
- Si cuenta menos de lo reservado (por ejemplo 2 con 3 reservadas), el stock queda en negativo y aparece en "Reconciliación":
  revise esas reservas.
- Las diferencias quedan registradas como ajustes en el kardex.
- Si cambia el stock de un producto ya importado, hágalo con un ajuste o un conteo, no volviendo a importar.
- Antes de arrancar, el negocio repite el conteo físico inicial; si no, el punto de partida es el stock importado. Está por
  confirmar con el dueño.
:::

### Vencimientos (frial)

**Para qué sirve:** ver qué lotes de carne están por vencer.

1. Abra "Inventario" y pulse "Vencimientos".
2. Elija el plazo: "7 días", "15 días" o "30 días". La lista incluye los lotes que ya vencieron.
3. Lea las columnas "Producto", "Lote", "Entró en", "Vence", "Días" y "Saldo estimado".

<!-- captura: panel-vencimientos | /panel/inventario/vencimientos, encargado, negocio frial, con lotes por vencer y uno ya vencido | marcas: 2=botones "7 días", "15 días" y "30 días", 3=columnas "Vence", "Días" y "Saldo estimado" | viewport: 1280x800 -->
![Lotes por vencer en el frial](img/panel-vencimientos.png)

::: bueno-saber
El "Saldo estimado" es una estimación: el más viejo sale primero y no se descuenta en cada venta.
:::

### Reportes

**Para qué sirve:** mirar cuánto se vendió, cobró, ganó y qué stock hay, y bajarlo a Excel. "Reportes" necesita poder ver
reportes.

1. Abra "Reportes".
2. Elija el reporte.
3. Elija las fechas "Desde" y "Hasta" (atajos: "Hoy", "Este mes", "Mes anterior").
4. Pulse "Aplicar".
5. Para guardar los datos, pulse "Descargar Excel".

<!-- captura: panel-reportes-encargado | /panel/reportes, dueño, tienda, reporte de ventas con rango del mes y una tabla con datos | marcas: 2=enlaces con los nombres de los reportes (por ejemplo "Ventas"), 3=fechas "Desde" y "Hasta" y atajos "Hoy", "Este mes" y "Mes anterior", 4=botón "Aplicar", 5=botón "Descargar Excel" | viewport: 1280x800 -->
![Pantalla de reportes con filtros y tabla](img/panel-reportes-encargado.png)

Reportes de cada negocio:

- Tienda: "Ventas" (por día, vendedor, producto, categoría o marca, con "Agrupar por"), "Más vendidos", "Stock" y "Caja".
- Frial: "Ventas" (por día o por "Corte", con kilos), "Stock" y "Caja". Los lotes por vencer están en el botón "Vencimientos".
- Lavandería: "Ingresos" (por día o "Servicio", con kilos), "Insumos" y "Caja".

::: bueno-saber
- Bajo los reportes un texto dice qué cuenta ese reporte y por qué día.
- El rango máximo es de 366 días y 5.000 filas. Si lo supera, el sistema pide dividir el reporte.
- "Ventas" cuenta lo vendido; "Caja" cuenta lo cobrado. Una venta a crédito entra entera el día de la venta y una reserva
  entra cuando se completa; los anticipos, las cuotas y el interés no entran en "Ventas": están en "Caja". Por eso los dos
  reportes no tienen por qué dar lo mismo.
- La fecha de una venta es el día en que llegó al servidor (hora de La Paz): una venta hecha sin conexión cuenta el día en que se
  envió. Una devolución resta en su propia fecha. En "Caja" cada caja cuenta por el día en que se abrió, y una venta sin
  conexión cuenta en la caja donde se hizo, aunque llegue después.
- En lavandería, "Ingresos" cuenta las órdenes recibidas (se cobran al recibirlas; una orden anulada no cuenta) y "Caja" cuenta
  el efectivo y el QR de las órdenes.
- Ganancia = neto menos cantidad por costo guardado al vender. Un producto sin costo cargado no suma ganancia y se cuenta
  aparte: el reporte avisa "línea sin costo cargado: la ganancia está incompleta".
- Costo, ganancia y valor del stock se ven solo con permiso de costos (dueño, encargado y contador).
- El reporte "Insumos" exige poder ver reportes y ver costos a la vez. Muestra cantidad por costo de cada insumo y día. Un
  consumo sin costo no suma al gasto. Los consumos revertidos no cuentan.
- El reporte "Stock" admite "Mostrar": "Todo", "Stock bajo" o "Sin movimiento" (con "Sin salidas hace" N días). Con más de
  5.000 productos activos pide dividir.
- Los reportes se bajan solo a Excel. No hay PDF, gráficos, reportes por correo ni un resumen de los tres negocios juntos.
- El archivo se llama `<reporte>-<negocio>-<desde>-<hasta>.xlsx`. No lo guarde de nuevo como CSV: un texto que empiece con
  `=`, `+`, `-` o `@` podría interpretarse como fórmula en otro programa.
:::

## Cuando hace falta

### Productos

"Productos" muestra el catálogo. Se busca escribiendo o escaneando un código de barras; la búsqueda no distingue tildes
("cafe" encuentra "café"). Los filtros son "Categoría", "Marca", "Sin precio" e "Incluir inactivos"; "Quitar filtros" los
limpia. Un producto sin precio en alguna lista lleva una etiqueta ámbar ("Sin precio").

Puede buscar varias palabras en cualquier orden ("sharp 32"): salen los productos que las tienen todas. Lo mismo vale en
"Inventario" y "Precios".

Para filtrar por pulgadas, litros, kilos y otras medidas, elija una "Categoría" y pulse "Buscar": aparecen solo las
medidas que hay en ella (en televisores, "Pulgadas"). Elija una y pulse "Buscar" otra vez. Funciona igual en "Inventario".
El dato sale del **nombre del producto** (por ejemplo "tv 32' smart" o "olla 7,5 litros"): si un producto no aparece al
filtrar, edite su nombre y escriba ahí la medida con su unidad.

#### Crear un producto

1. Pulse "Nuevo producto".
2. Llene "Código", "Código de barras" (opcional), "Nombre", "Marca", "Modelo", "Categoría" (o "Sin categoría"), "Tipo" y
   "Unidad" ("Unidad" o "Kilogramo").
3. Escriba el "Stock mínimo": cuando el stock baje de ese número, el producto sale en la lista de stock bajo. Si lo deja vacío,
   no avisa.
4. Escriba la "Garantía (meses)": número entero. Sale impresa en la nota de venta.
5. Marque "Controla número de serie" solo si cada unidad lleva su serie (por ejemplo, equipos).
6. En el frial, un producto por "Unidad" tiene el campo "Peso del paquete (kg)", para paquetes de peso fijo.
7. Pulse "Crear producto".

<!-- captura: panel-producto-nuevo | /panel/productos/nuevo, encargado, tienda, formulario con nombre, código y categoría escritos | marcas: 2="Código", "Nombre", "Categoría" y "Unidad", 3="Stock mínimo", 4="Garantía (meses)", 5=casilla "Controla número de serie", 7=botón "Crear producto" | viewport: 1280x800 -->
![Formulario de producto nuevo](img/panel-producto-nuevo.png)

::: bueno-saber
- Los precios no se cargan aquí: se cargan en "Precios" (ver «Precios y listas»).
- El "Código" y el "Código de barras" no se repiten dentro del negocio. Los productos de la importación inicial conservan como
  código interno el número que traían. Es lo que se supone por ahora; está por confirmar con el dueño.
- Una variante (otro color, otra talla) es otro producto, con su código y su stock.
- Un producto que ya tiene movimientos no cambia de tipo ni de unidad, ni se le quita el control de serie. Activar el control de
  serie en un producto que ya tiene stock sin series tampoco se puede.
- Qué productos llevan número de serie lo decide el dueño (por ahora, solo los equipos grandes) y se marca aquí. La
  importación no activa series.
- En el frial, si cambia el peso de un paquete, los kilos de las ventas pasadas se calculan con el peso nuevo. Si el paquete es
  otro, cree otro producto.
:::

#### Desactivar y reactivar un producto

Un producto con movimientos no se borra: se desactiva.

1. Abra la ficha del producto.
2. Pulse "Desactivar producto".
3. Confirme con "Desactivar".

El producto deja de ofrecerse en la venta; su historial y su stock se conservan. Si todavía tiene stock, se puede seguir sacando
(salida o ajuste), trasladando y contando: aparece en esas pantallas marcado "(inactivo)". Para volver a ofrecerlo, pulse
"Reactivar producto".

#### Foto del producto

1. En la ficha del producto, pulse "Elegir foto" (o "Cambiar foto").
2. Elija la imagen: JPG, PNG o WebP. No se admite SVG.

La foto se achica sola antes de subir (a un máximo de 1.200 píxeles de lado), así que una foto del celular no hace falta
reducirla antes. Si no se puede achicar, se sube tal cual y rige el límite de 5 MB.

**Ver la foto en grande.** En la lista de productos, pulse la miniatura de un producto: se abre la foto ampliada. Pulse "Cerrar" o
la tecla Escape para volver. Si la foto no carga, la ventana dice "No se pudo cargar la foto.".

<!-- captura: panel-foto-ampliada | /panel/productos, dueño, tienda, producto con foto de prueba, ventana de la foto ampliada abierta (la miniatura queda detrás de la ventana y no se marca) | marcas: 1=foto ampliada, 2=botón "Cerrar" | viewport: 1280x800 -->
![Foto de un producto ampliada desde la lista](img/panel-foto-ampliada.png)

Los números de la captura:

1. Foto ampliada.
2. Botón "Cerrar".

::: bueno-saber
Esa misma foto aparece, chica, en el buscador y en el carrito del punto de venta. Allí también se toca para verla en grande.
Sin internet no se ven las fotos: queda el dibujo de un paquete.
:::

#### Categorías

1. Pulse "Categorías".
2. Escriba el "Nombre de la categoría".
3. Pulse "Crear categoría".

Una categoría no se puede borrar, solo renombrar: pulse "Renombrar".

### Precios y listas

**Para qué sirve:** cargar o cambiar los precios. "Precios" es una grilla con todos los productos: una fila por producto, una
columna por lista de precios. Se muestran 50 productos por página.

1. Busque el producto, o marque "Sin precio" para ver solo los que faltan.
2. Elija la "Moneda" de la fila: "Bs" o "USD". Vale para todas sus listas.
3. Escriba el precio en cada lista.
4. Pulse "Guardar cambios".
5. Para pasar de página pulse "Siguiente". Si cambió algo, guarde antes de pasar.

<!-- captura: panel-precios | /panel/precios, encargado, tienda, un producto con precio modificado sin guardar y uno en USD | marcas: 1=buscador y filtro "Sin precio", 2=selector "Moneda" de una fila, 3=celdas de precio por lista, 4=botón "Guardar cambios" | viewport: 1280x800 -->
![Grilla de precios con las listas de cada producto](img/panel-precios.png)

Listas de precios:

- Tienda y frial: "Contado", "Crédito", "Mayorista" y "Mínimo".
- Lavandería: "Normal" y "Express".

::: bueno-saber
- El precio "Mínimo" es el piso: hasta ese precio el vendedor puede negociar sin permiso. Por debajo hace falta el permiso de
  descuento, y el descuento cuenta para el tope (ver «Tope de descuento»).
- Un producto sin precio en la lista elegida no se puede vender. El punto de venta lo rechaza con "Un producto del carrito ya no
  tiene precio en esa lista (contado o crédito)."
- En una fila, los precios van todos en Bs o todos en USD.
- Con precio en USD, el precio en Bs se calcula con el tipo de cambio vigente y se redondea a 2 decimales (regla de redondeo
  supuesta por ahora; está por confirmar con el dueño). Si no hay tipo de cambio, la fila dice "Falta tipo de cambio" y el
  producto queda sin precio en Bs.
- Se cobra siempre en Bs. El dólar solo sirve para fijar precios; no se cobra en dólares. Es lo que se supone por
  ahora; está por confirmar con el dueño.
- Se guarda solo lo que se cambió: la fila cambiada muestra "Modificada".
- La columna "Costo (Bs)" aparece solo para quien puede ver costos y ajustar inventario. Si un producto tiene costos distintos por
  ubicación, la grilla muestra "Varía"; escribir un costo nuevo los reemplaza a todos. Los servicios no tienen costo.
:::

::: si-falla
Un precio admite hasta 2 decimales. Si alguno tiene más, aparece "Hay montos inválidos. No se guardó nada." y la pantalla no
señala cuál es la fila: revise las que cambió.
:::

### Tipo de cambio y dólar paralelo

**Para qué sirve:** fijar el valor del dólar con el que se calculan los precios en USD. La pantalla "Tipo de cambio" muestra el
valor "Vigente", el "Historial" (últimos 20 registros) y el formulario "Registrar nuevo".

1. Abra "Tipo de cambio".
2. Escriba el valor en "Bs por 1 USD" (por ejemplo 6,96).
3. Pulse "Registrar tipo de cambio".
4. Si el valor se aleja más de 20 % del vigente, el sistema pregunta "¿Registrar Bs … por 1 USD?". Revise que no sea un error de
   tipeo y confirme con "Registrar".

<!-- captura: panel-tipo-cambio | /panel/tipo-cambio, encargado, con tipo de cambio vigente, historial y la tarjeta del dólar paralelo (con la lectura simulada) | marcas: 2=campo "Bs por 1 USD", 3=botón "Registrar tipo de cambio" | viewport: 1280x800 -->
![Pantalla de tipo de cambio con el dólar paralelo de referencia](img/panel-tipo-cambio.png)

::: bueno-saber
Rige siempre el tipo de cambio más reciente. Al registrar uno nuevo cambia el precio en Bs de todos los productos con precio en
USD, sin tocarlos uno por uno. Las ventas ya hechas no cambian: guardan el tipo de cambio y el precio que vio el vendedor.
:::

**Dólar paralelo (solo referencia).** Junto al formulario aparece una tarjeta con el dólar paralelo ("Paralelo Bs …", la hora de
lectura y la fuente "paralelo.bo").

- Si la lectura tiene más de 15 minutos, agrega "(desactualizado)". Si no se pudo leer, dice "Paralelo: sin datos".
- "Usar este valor" copia el número al campo del tipo de cambio, pero no lo guarda: hay que pulsar "Registrar tipo de cambio".
- Nunca cambia por sí solo el tipo de cambio vigente ni las ventas.
- La fuente es un sitio externo, sin garantía de que esté disponible.

### Salida o ajuste

**Para qué sirve:** sacar stock que no es una venta, o corregir una diferencia. Necesita el permiso de ajustar inventario
(dueño y encargado).

1. Abra "Inventario" y pulse "Salida o ajuste".
2. Elija el "Tipo": "Ajuste (con signo)", "Dañado", "Merma", "Cambio por garantía" o "Devolución a proveedor".
3. Busque el producto, elija la ubicación y escriba la "Cantidad". En el "Ajuste (con signo)", −2 resta y +2 suma.
4. Escriba el "Motivo". Es obligatorio y queda en el kardex.
5. Pulse "Registrar".

<!-- captura: panel-inventario-salida | /panel/inventario/salida, encargado, tienda, tipo "Dañado", producto y cantidad escritos, motivo escrito | marcas: 2="Tipo", 3=producto y "Cantidad", 4="Motivo", 5=botón "Registrar" | viewport: 1280x800 -->
![Formulario de salida o ajuste](img/panel-inventario-salida.png)

::: bueno-saber
- "Merma" es solo del frial y se anota en kilos.
- Si el producto lleva número de serie, hay que elegir las series que salen, en igual cantidad.
- Un producto desactivado que aún tiene stock también se puede sacar; en la lista se marca "(inactivo)".
- Los productos por unidad aceptan cantidades enteras; los de kilo, hasta 3 decimales con coma.
:::

### Traslado

**Para qué sirve:** mover stock de una ubicación a otra (por ejemplo, del depósito a la tienda). El total del producto no cambia.

1. Abra "Inventario" y pulse "Traslado".
2. Busque el producto, elija "Origen" y "Destino", y escriba la cantidad.
3. Pulse "Registrar traslado".

::: bueno-saber
- Un producto desactivado con stock también se puede trasladar.
- Si el origen no tiene stock suficiente, la pantalla avisa "El traslado supera el stock del origen" y ofrece "Trasladar igual".
:::

### Kardex de un producto

**Para qué sirve:** ver el historial de movimientos de un producto. El kardex es de solo lectura.

1. Abra "Inventario" y entre al producto.
2. Mire "Fecha", "Movimiento", "Ubicación", "Cantidad", "Usuario" y "Motivo y referencia".
3. Filtre por "Ubicación" si hace falta.
4. Para guardarlo, pulse "Descargar Excel" (hasta 5.000 movimientos).

<!-- captura: panel-kardex-encargado | /panel/inventario/[productoId], encargado, tienda, producto con una entrada, una venta y un ajuste | marcas: 2=columnas "Movimiento", "Cantidad" y "Motivo y referencia", 3=filtro "Ubicación", 4=botón "Descargar Excel" | viewport: 1280x800 -->
![Kardex de un producto](img/panel-kardex-encargado.png)

::: bueno-saber
- La referencia es el documento que originó el movimiento: sale como "Ref.: Venta C1-000012" o "Ref.: Compra del 10/11/2026".
- El stock siempre coincide con la suma de los movimientos del kardex. El kardex no se edita ni se borra: un error se corrige con
  otro movimiento que lo compense.
:::

### Stock negativo

El sistema deja vender con stock en 0 o insuficiente, porque el mostrador no debe frenarse. El producto queda con stock negativo
y aparece en "Reconciliación" (bloque "Stock negativo") para que se revise y se corrija con un ajuste o un conteo.

### Consumo de insumos (lavandería)

**Para qué sirve:** descontar lo que se gastó de detergente, bolsas, ganchos y otros insumos. Los insumos son productos de la
lavandería con su stock; se compran con una compra o se cargan con una entrada.

1. Abra "Inventario" y pulse "Consumo". Se abre "Salida o ajuste" con el tipo "Consumo de insumo".
2. Elija el "Insumo", la ubicación y la "Cantidad".
3. Escriba el "Motivo" y pulse "Registrar".

<!-- captura: panel-insumo-consumo | /panel/inventario/salida?tipo=consumo, encargado, negocio lavandería, insumo, cantidad y motivo escritos | marcas: 2="Insumo" y "Cantidad", 3="Motivo" y botón "Registrar" | viewport: 1280x800 -->
![Formulario de consumo de un insumo](img/panel-insumo-consumo.png)

Si cargó un consumo por error:

1. Entre al kardex del insumo.
2. Pulse "Revertir" en esa línea.
3. Escriba el "Motivo de la reversión" y pulse "Revertir consumo".

Se agrega un movimiento que devuelve la cantidad al stock; el consumo original queda en el kardex.

::: bueno-saber
- El consumo puede dejar el stock del insumo en negativo, como una venta.
- Por ahora solo el dueño y el encargado registran consumo; el empleado de lavandería no. Es un supuesto, por confirmar con el
  dueño: si quiere que el empleado también lo haga, se cambia el permiso.
- El gasto en insumos se ve en "Reportes", reporte "Insumos".
:::

### Clientes

**Para qué sirve:** llevar la lista de clientes del negocio (tienda, frial y lavandería). Los clientes son de cada negocio: un
cliente de un negocio no aparece en otro.

1. Abra "Clientes" y busque por nombre o documento (sin distinguir tildes).
2. Para crear, en el bloque "Nuevo cliente" llene "Nombre", "CI o NIT", "Teléfono" y "Dirección" y pulse "Guardar cliente".
3. Para editar, pulse "Editar" en la fila, cambie los datos y pulse "Guardar cambios".

::: bueno-saber
- El "CI o NIT" es único dentro del negocio. Si ya existe, el sistema avisa "Ya existe un cliente con ese documento. Búscalo y
  selecciónalo."
- La venta por defecto va a "General". En lavandería el cliente es obligatorio.
- Los datos personales de los clientes no se comparten con otros negocios.
:::

### Créditos (tienda y frial)

**Para qué sirve:** llevar las cuentas por cobrar. La lavandería no tiene crédito. Las cuotas se cobran en el punto de venta,
por la caja; en "Créditos" se consulta, se cargan saldos antiguos y se fijan los parámetros.

<!-- captura: panel-creditos-encargado | /panel/creditos, encargado, tienda, con un crédito con cuota vencida y saldo por cliente | marcas: 1=bloque "Cuotas vencidas", 2=bloque "Saldo por cliente", 3=bloque "Cargar saldo inicial", 4=bloque "Parámetros del crédito" | viewport: 1280x800 -->
![Cuentas por cobrar, saldo por cliente y cuotas vencidas](img/panel-creditos-encargado.png)

Los números de la captura:

1. "Cuotas vencidas": cada cliente con atraso, con días de atraso.
2. "Saldo por cliente": cuánto debe cada cliente. Entrar al crédito muestra su detalle: "Cuotas", "Pagos recibidos" y "Saldo".
3. "Cargar saldo inicial".
4. "Parámetros del crédito".

#### Cómo funciona un crédito

La venta a crédito se hace en el punto de venta, con conexión, con el cliente elegido y la lista "Crédito" (ver «Venta a
crédito»). Los parámetros por defecto del negocio son:

- "Inicial mínima (%)": 50 %.
- "Cuotas por defecto": 3.
- "Interés mensual (%)": 2,5 %.
- "Máximo de cuotas": 12 (se puede subir hasta 36).

::: bueno-saber
- Solo el dueño y el encargado crean un crédito, cargan un saldo inicial o cambian los parámetros. Cobrar una cuota lo hace quien
  tiene caja, es decir, el vendedor también.
- La inicial debe ser mayor a 0 y menor al total. Si queda por debajo del mínimo, el punto de venta avisa "La inicial es menor
  al mínimo del negocio. Sube la inicial."
- Las cuotas son mensuales. Vencen la fecha de la venta más 1, 2, 3… meses (si el mes es más corto, el último día del mes). Hay
  un solo interés por negocio.
- El interés vive en las cuotas: no se suma al total de la venta ni a los reportes de ventas.
- El cálculo del interés es un supuesto: por ahora, sobre el saldo, con cuota fija; la última cuota absorbe la diferencia de
  redondeo. Está por confirmar con el dueño. Si el cliente dice que es sobre el total, solo cambia el plan de cuotas.
- Un cobro admite pago parcial. Cubre las cuotas de la más vieja a la más nueva. No se puede pagar más que el saldo: "El pago
  supera el saldo del crédito."
- Si el cliente paga todo el saldo de una vez, por ahora se cobra el interés completo de todas las cuotas, también el de los
  meses que todavía no pasaron. Está por confirmar con el dueño.
- Los documentos del crédito son tres casillas ("CI", "Comprobante de domicilio" y "Pagaré"); no se guardan archivos. Se pueden
  marcar o desmarcar después de vender: en el detalle del crédito, "Documentos entregados", cambie las casillas y pulse
  "Guardar documentos". Cada cambio queda registrado.
- El plan de cuotas se vuelve a imprimir desde el detalle del crédito, con "Imprimir plan" (hoja A4).
- No hay recibo imprimible de una cuota: el comprobante es el saldo en pantalla.
:::

::: cuidado
Una venta con crédito no se anula ni se devuelve, y una venta a crédito o de reserva hecha por error no tiene reverso. Lo único
que se revierte es el último pago de una cuota.
:::

<!-- captura: panel-credito-detalle | /panel/creditos/[id], encargado, tienda, crédito con cuotas, un pago hecho y documentos entregados | marcas: 1=tabla "Cuotas", 2=bloque "Pagos recibidos", 3="Saldo", 4="Documentos entregados", 5=botón "Imprimir plan", 6=bloque "Anular último pago" | viewport: 1280x800 -->
![Detalle de un crédito con cuotas, pagos y saldo](img/panel-credito-detalle.png)

Los números de la captura (detalle de un crédito):

1. Tabla "Cuotas".
2. Bloque "Pagos recibidos".
3. "Saldo".
4. "Documentos entregados".
5. Botón "Imprimir plan".
6. Bloque "Anular último pago".

#### Anular el último pago de una cuota

**Para qué sirve:** corregir un cobro registrado por error. Necesita el permiso de anular.

1. Entre al crédito.
2. En "Anular último pago", elija la "Caja que devuelve el efectivo": debe ser una caja abierta con efectivo suficiente. Puede
   ser distinta de la que cobró.
3. Escriba el "Motivo de la anulación".
4. Pulse "Anular último pago" y luego "Anular pago".

El saldo del crédito sube ese monto y el pago queda marcado como anulado; no se borra.

::: si-falla
- Si no hay ninguna caja abierta, la pantalla dice que hay que abrir una en el punto de venta.
- Si ya hay un pago más reciente: "Solo se puede anular el último pago del crédito. Recarga la página."
- Si la caja no tiene efectivo: "La caja elegida no tiene efectivo suficiente para devolver ese pago. Elige otra caja."
:::

#### Cargar un saldo inicial

**Para qué sirve:** registrar créditos que ya existían antes de usar el sistema.

1. En "Cargar saldo inicial", elija el cliente.
2. Escriba el "Saldo que debe (Bs)", las "Cuotas restantes" y cuándo "Primera cuota vence".
3. Pulse "Cargar saldo inicial".

::: bueno-saber
- No genera venta ni mueve la caja, y se carga sin interés: el monto es lo que se debe. Las demás cuotas vencen el mismo día de
  los meses siguientes.
- La forma en que el negocio entrega los saldos (carga manual, de 1 a 20 créditos) es un supuesto; está por confirmar con el
  dueño.
:::

Para anular un saldo inicial, entre al crédito y pulse "Anular saldo inicial". Escriba el "Motivo de la anulación" y confirme.
Solo se puede mientras no tenga pagos: un crédito que tuvo pagos no se anula, aunque esos pagos estén revertidos ("Ese crédito
ya tiene pagos (o ya no está activo): no se puede anular.").

#### Parámetros del crédito

Cambie los números y pulse "Guardar parámetros". Valen para los créditos nuevos de ese negocio.

## En el punto de venta

El dueño y el encargado también entran al punto de venta. Para entrar, abrir la caja, vender, cobrar, trabajar sin internet,
mover la caja y cerrarla, vale el manual del vendedor, que también recibe. Aquí van solo las diferencias.

Usted puede, además del vendedor:

- dar descuentos y bajar el precio por debajo del mínimo, dentro del tope del negocio;
- vender a crédito (solo el encargado y el dueño tienen el botón "Vender a crédito");
- crear reservas con anticipo, completarlas y cancelarlas (necesitan conexión y caja abierta). Cancelar es solo del encargado y del dueño: el
  vendedor crea y completa reservas, pero no las cancela;
- cobrar cuotas de un crédito con el botón "Cuotas", igual que el vendedor.

::: bueno-saber
Con la caja cerrada, el punto de venta oculta la zona de venta (la grilla de productos, "Cobrar", F2 y "/") y solo se ve "Abrir
caja". Abra la caja antes de empezar: el vendedor ve lo mismo.
:::

### Descuento general en Bs o %

**Para qué sirve:** dar un descuento a toda la venta. Usted lo ve en el carrito si tiene permiso de descuento y el tope del
negocio es mayor que 0.

1. Arme el carrito.
2. En "Descuento general (toda la venta)", elija la unidad: "Bs" o "%".
3. Escriba el descuento. La pantalla muestra a qué se aplica ("Se reparte entre los N productos según su importe") y el tope
   ("Tope: N %").
4. Mire el "Descuento general" y el "Total" antes de cobrar.

<!-- captura: pos-descuento-general-encargado | /pos, encargado, tienda, caja abierta, carrito con 2 productos, modo "%" con un descuento escrito | marcas: 2=selector de unidad "Bs" / "%", 3=campo "Descuento general" y texto del tope, 4=línea "Descuento general" y "Total" | viewport: 1280x800 -->
![Carrito con descuento general en porcentaje](img/pos-descuento-general-encargado.png)

::: bueno-saber
- El descuento se reparte entre las líneas según su importe, y el reparto se ve por línea en el carrito.
- El % se redondea hacia abajo para no pasar el tope.
- Si el descuento pasa el tope, la pantalla avisa "El descuento supera el tope de N %." y no deja cobrar.
- Con el tope en 0 %, la pantalla dice "Los descuentos están desactivados (tope 0 %). Un encargado puede configurarlo." El tope lo
  fija el dueño (ver «Tope de descuento»).
- El vendedor no descuenta: ve "Sin permiso de descuento". El encargado vende desde su propia sesión; no hay clave de
  autorización en el equipo del vendedor.
:::

### Venta a crédito

**Para qué sirve:** vender con una inicial y el resto en cuotas mensuales con interés (solo tienda y frial).

1. Arme el carrito y elija un cliente: es obligatorio. La lista de precios es "Crédito"; valen el mismo piso de precio y el
   mismo tope de descuento que al contado.
2. Marque "Vender a crédito".
3. Escriba la "Inicial (Bs)" (mayor a 0 y menor al total; el mínimo por defecto es el 50 % del total y la pantalla lo muestra) y
   elija las "Cuotas" (por defecto 3, hasta el máximo del negocio).
4. Marque los "Documentos recibidos": "Cédula de identidad", "Comprobante de domicilio" y "Pagaré firmado".
5. Revise el plan de cuotas, en el recuadro gris. Si la inicial es menor al mínimo aparece "La inicial es menor al mínimo del negocio. Sube la
   inicial."
6. Pulse "Cobrar" y cobre la inicial ("Cobrar la inicial del crédito", "Confirmar cobro"). El resto queda en cuotas mensuales
   con interés; la primera vence un mes después de la venta.
7. Desde la nota, "Plan de cuotas" abre el plan para imprimir en A4.

<!-- captura: pos-credito | /pos, encargado, tienda, caja abierta, carrito con un producto, cliente elegido, "Vender a crédito" marcado con inicial y 3 cuotas | marcas: 1=cliente elegido, 2=casilla "Vender a crédito", 3="Inicial (Bs)" y "Cuotas", 4="Documentos recibidos", 5=recuadro con el plan de cuotas, 6=botón "Cobrar" | viewport: 1280x800 -->
![Venta a crédito en el punto de venta](img/pos-credito.png)

::: cuidado
Necesita conexión: no se guarda para enviar después. La venta con crédito no se anula ni se devuelve. Revise bien antes de cobrar.
:::

### Cobrar una cuota

**Para qué sirve:** cobrar una cuota de un crédito en el mostrador. Lo hace quien puede usar la caja, también el vendedor.

1. En la barra del punto de venta, pulse "Cuotas". Hace falta caja abierta.
2. Busque al cliente y vea sus créditos con saldo.
3. Pulse "Cobrar cuota" en el crédito.
4. En el diálogo, revise el "Monto a cobrar (Bs)": por defecto es el monto de la próxima cuota (o el saldo, si es menor); puede escribir otro monto hasta el saldo (pago parcial).
5. Reparta el cobro: escriba el "Pago por QR (Bs)" (o pulse "Todo QR"); el resto se cobra en "Efectivo recibido (Bs)".
6. Con QR, marque "Confirmo que recibí … por QR en mi cuenta" solo después de verlo en el celular.
7. Pulse "Confirmar cobro".

<!-- captura: pos-cobro-cuota-encargado | /pos, encargado, tienda, caja abierta, "Cuotas" abierto, diálogo "Cobrar cuota" con monto y QR parcial | marcas: 4="Monto a cobrar (Bs)", 5="Pago por QR (Bs)", botón "Todo QR" y "Efectivo recibido (Bs)", 6=casilla "Confirmo que recibí … por QR en mi cuenta", 7=botón "Confirmar cobro" | viewport: 1280x800 -->
![Diálogo para cobrar una cuota con monto, QR y efectivo](img/pos-cobro-cuota-encargado.png)

::: bueno-saber
- Todo se hace en un solo diálogo: monto, QR y efectivo.
- Un pago parcial se aplica a la cuota más vieja. No se cobra más que el saldo.
- Si se recarga la página a mitad del cobro, en "Cuotas" queda el aviso "Cobro sin confirmar de Bs … a …". Pulse
  "Reintentar o verificar" y no cobre otra vez al cliente hasta saber si quedó registrado. Mientras haya un cobro sin confirmar no se cierra la caja.
- No hay recibo impreso: el saldo en pantalla es el comprobante.
:::

### Reservas con anticipo

Las reservas (solo tienda y frial) las crean el dueño, el encargado y el vendedor, con conexión y caja abierta. Cancelar una
reserva libera el stock y devuelve el anticipo por la caja de quien la cancela, por el mismo medio y monto. Cancelar exige
además el permiso de anular: el vendedor ve "Para cancelar la reserva, pide a un encargado." y la cancela el encargado o el dueño. Que el
anticipo se devuelva así es lo que se supone por ahora; está por confirmar con el dueño.

### Actualización del punto de venta

Cuando hay una versión nueva, el punto de venta la toma solo al abrirlo, si nadie tocó la pantalla y no hay nada pendiente. Si
no, muestra "Actualización disponible" con el botón "Actualizar ahora": púlselo cuando no haya una venta en curso. La primera
vez, en cada equipo con el punto de venta instalado, se pulsa a mano. Con operaciones sin enviar o rechazadas, el botón queda
apagado hasta que se resuelvan.

## Solo el dueño

Las pantallas de este capítulo ("Usuarios", "Dispositivos", "Descuento" y "Datos del negocio") aparecen solo con el permiso de
usuarios. En tienda y frial lo tiene solo el dueño. En lavandería lo tienen el dueño y el encargado, pero a los encargados solo
los gestiona el dueño.

### Usuarios

**Para qué sirve:** crear cuentas del personal y controlar quién entra. "Usuarios" lista al personal del negocio: "Nombre",
"Rol", "Estado" y "Acciones". Su propia fila dice "Tú". Los roles son "Dueño", "Encargado", "Contador", "Vendedor" y "Empleado".

<!-- captura: panel-usuarios | /panel/usuarios, dueño, tienda, con 3 personas en la lista (vendedor, contador, una desactivada) | marcas: 1=bloque "Cuenta nueva", 2=selector "Rol", 3=lista de personas, 4=botón "Restablecer contraseña" de una fila, 5=botón "Desactivar", 6=bloque "Agregar persona de otro negocio" | viewport: 1280x800 -->
![Lista de usuarios con cuenta nueva y agregar persona](img/panel-usuarios.png)

Los números de la captura:

1. Bloque "Cuenta nueva".
2. Selector "Rol".
3. Lista de personas.
4. Botón "Restablecer contraseña" de una fila.
5. Botón "Desactivar".
6. Bloque "Agregar persona de otro negocio".

#### Crear una cuenta

1. En "Cuenta nueva", escriba el nombre y el "Correo".
2. Elija el "Rol". "Encargado" solo lo ofrece el dueño.
3. Escriba la "Contraseña inicial": 8 o más caracteres, con letras y dígitos.
4. Pulse "Crear cuenta".
5. Dígale la contraseña a esa persona cara a cara; no la mande por un grupo ni la deje anotada.

::: cuidado
La contraseña no se vuelve a mostrar.
:::

Por ahora faltan los correos y roles del personal; se cargan aquí cuando el negocio los defina. Las personas de la
lavandería que también trabajan en la tienda se asignan a ambos negocios; es un supuesto, por confirmar con el dueño.

#### Agregar una persona de otro negocio

1. En "Agregar persona de otro negocio", elija la "Persona" y el "Rol en este negocio".
2. Pulse "Agregar al negocio".

#### Cambiar el rol

En la fila, use el selector de rol y confirme con "Cambiar rol". El cambio vale de inmediato y solo en este negocio.

#### Restablecer la contraseña

1. En la fila de la persona, pulse "Restablecer contraseña".
2. Escriba la "Contraseña nueva" (8 o más caracteres, con letras y números) y "Repite la contraseña".
3. Pulse "Restablecer contraseña". Aparece "Contraseña restablecida. Entrégasela a la persona y pídele que la cambie al entrar."

::: bueno-saber
La contraseña anterior deja de servir, pero las sesiones que la persona ya tenía abiertas no se cierran. Si sospecha que la
cuenta la tiene otra persona: "Desactivar", restablezca la contraseña y "Reactivar".
:::

#### Desactivar o quitar

- "Desactivar" corta el acceso de esa persona a todos sus negocios, al instante. Sus datos se conservan; se puede "Reactivar".
- "Quitar" la saca de este negocio y conserva su cuenta y sus otros negocios. Si es su último negocio, no se puede quitar: hay
  que desactivar la cuenta.

::: bueno-saber
- Un equipo sin conexión puede seguir vendiendo hasta 72 horas con una cuenta desactivada; después se bloquea.
- Una persona desactivada que intenta entrar ve "Correo o contraseña incorrectos", igual que con una clave equivocada: la
  pantalla no dice que la cuenta está desactivada. Si alguien avisa que su clave dejó de funcionar, revise primero aquí si
  figura como desactivada.
- Solo el dueño gestiona a los encargados y a otros dueños: darles ese rol, cambiárselo, quitarlos, desactivarlos, reactivarlos
  o restablecer su contraseña. Vale también en lavandería, donde el encargado gestiona al resto del personal pero no a otros
  encargados.
- No se puede dejar el negocio sin un dueño activo, ni cambiar el propio rol, ni quitarse a sí mismo.
:::

### Datos del negocio

**Para qué sirve:** guardar lo que sale impreso en la nota de venta y en la boleta de lavandería. Cada negocio tiene los suyos:
mire cuál es el negocio activo antes de guardar.

1. Abra "Datos del negocio" (grupo "Configuración").
2. Escriba el "NIT" (hasta 20 caracteres, en una sola línea).
3. Escriba los "Datos para la nota": la dirección y el teléfono, hasta 300 caracteres y 6 líneas. El teléfono no es un campo
   aparte: va dentro de este texto.
4. Pulse "Guardar datos". Aparece "Datos guardados."

<!-- captura: panel-negocio | /panel/negocio, dueño, tienda, NIT y datos de ejemplo escritos | marcas: 2=campo "NIT", 3=campo "Datos para la nota", 4=botón "Guardar datos" | viewport: 1280x800 -->
![Datos del negocio: NIT y datos para la nota](img/panel-negocio.png)

::: bueno-saber
- Si algo pasa de esos límites, la pantalla lo avisa y no guarda. Dejar un campo vacío es válido: esa línea sale sin él.
- El NIT y el texto salen arriba de la nota, bajo el nombre del negocio. Las notas ya impresas no cambian.
- Cada cambio queda registrado.
:::

### Dispositivos

**Para qué sirve:** registrar las cajas y equipos. El prefijo identifica los comprobantes de cada equipo. Hoy hay una caja por
negocio, cada una con su propio prefijo.

1. Abra "Dispositivos".
2. Escriba el "Nombre" y el "Prefijo" (una letra y 1 o 2 dígitos, por ejemplo C2).
3. Elija la "Ubicación".
4. Pulse "Registrar dispositivo".

::: bueno-saber
Un prefijo no se repite dentro del negocio. Sin equipo elegido no se vende, y cada equipo lleva su propia numeración de notas
(`PREFIJO-000123`).
:::

### Tope de descuento

**Para qué sirve:** fijar el máximo de descuento que se puede dar sobre una venta, por negocio.

1. Abra "Descuento".
2. Escriba el "Tope (%)": un porcentaje de 0 a 100 (por ejemplo 10 o 7,5).
3. Pulse "Guardar tope".

<!-- captura: panel-descuento | /panel/descuento, dueño, tienda, tope escrito | marcas: 2=campo "Tope (%)", 3=botón "Guardar tope" | viewport: 1280x800 -->
![Pantalla del tope de descuento](img/panel-descuento.png)

::: bueno-saber
- El tope arranca en 0 %: con 0 % nadie descuenta. Hasta que el dueño lo defina, el mostrador no puede dar descuentos.
- El tope se mide sobre el subtotal de la venta. Un descuento mayor se rechaza con "El descuento supera el tope de N %."
- Descontar exige el permiso de descuento: dueño y encargado en tienda y frial; dueño, encargado y empleado en lavandería. El
  vendedor no descuenta.
:::

### Copias de seguridad

El sistema copia la base de datos solo, sin que nadie haga nada, dos veces al día, y guarda cada copia 30 días. Las fotos de los
productos se copian una vez por semana (los domingos) y se guardan 14 días. Las copias salen cifradas fuera del servicio donde
vive el sistema.

- **Qué se pierde en el peor caso.** Si el servicio se pierde por completo, se pierden los datos posteriores a la última copia:
  en el uso normal, hasta unas 15 horas; hasta unas 27 si el servicio que las corre se salta una corrida. De las fotos se
  pierden las subidas desde el último domingo, hasta 7 días. Con el servicio funcionando, las fotos no se pierden.
- **La clave de las copias.** Las copias se guardan cifradas; para leerlas hace falta una clave secreta.
  Está fuera del sistema, en poder del proveedor. Si se pierde, ningún respaldo se puede leer. Pida una copia fuera de línea de
  esa clave y guárdela en un lugar seguro y aparte.
- **Qué no cubre.** No copia nada fuera de la base y las fotos de productos, ni la configuración del proyecto.
- La restauración la hace el proveedor del sistema, no el negocio.

### Riesgos aceptados

Dos límites del sistema que el dueño debe conocer:

- Cualquier cuenta del negocio (también la de un vendedor o la del contador) puede leer los créditos, los saldos de los clientes
  y los movimientos de caja si sabe consultar la base de datos. Los permisos ordenan lo que muestran las pantallas; no impiden esa
  lectura. Tampoco el arqueo ciego del cajero es hermético.
- Quien tiene cuenta de vendedor y conocimientos técnicos puede saltarse el piso de precio y el tope de descuento enviando ventas
  "sin conexión". Queda marcado en "Reconciliación".

## Antes de arrancar

Pendientes del lado del negocio (por ahora):

1. Cargar el NIT y los "Datos para la nota" de cada negocio ("Datos del negocio"). Hasta cargarlos, la nota sale sin ellos.
2. Cargar los precios, el tope de descuento, los servicios de lavandería y el catálogo del frial (el frial entra sin catálogo: el
   negocio carga sus cortes y precios).
3. Hacer el conteo físico (ver «Conteo físico»).

::: bueno-saber
- La importación inicial de la tienda dejó en "Tienda" los productos sin ubicación, y los códigos de barras repetidos quedaron
  solo en la primera fila. Los posibles productos duplicados no se unieron: lo decide el dueño.
- Mientras el sistema y el cuaderno se usen a la vez (marcha en paralelo), el cuaderno sigue siendo el registro oficial: cada venta se
  anota también allí.
- La impresión de la nota se hace desde el navegador (ticket de 80 mm o A4) o guardando el PDF. No hay factura electrónica: la nota
  de venta es el comprobante.
:::

## Preguntas frecuentes

**¿Por qué no veo una pantalla del menú?** Su rol no tiene ese permiso, o el negocio activo no la usa (por ejemplo, "Créditos"
no existe en la lavandería).

**¿Cambié algo y no lo veo?** Mire el nombre del negocio, arriba del menú: quizá está en otro.

**¿Puedo anular una venta de ayer?** Solo si su caja sigue abierta. Si la caja ya cerró, use "Devolver". Pasadas 24 horas hace
falta además el permiso de devolución fuera de plazo (dueño y encargado).

**¿Puedo anular una venta a crédito o de una reserva?** No. No tienen reverso automático. Solo se anula el último pago de una cuota.

**El cajero cerró la caja y falta plata. ¿Qué hago?** Abra "Cajas", entre a la sesión y mire "Faltante" y "Movimientos". Revise si
hay ventas rechazadas sin resolver: su efectivo aparece como diferencia hasta que las reintente o las descarte.

**Una caja quedó abierta varios días. ¿Dónde la veo?** En "Cajas abiertas" de "Inicio" y en la lista de "Cajas". El reporte
"Caja" de "Reportes" cuenta cada caja por el día en que se abrió: con el atajo "Hoy" no la muestra. Para verla ahí, elija
un rango que incluya el día de apertura.

**El vendedor dice que el punto de venta dice "Sin conexión". ¿Se perdieron las ventas?** No. Se guardan en el equipo y se envían
solas al volver internet. Después revíselas en "Reconciliación".

**¿Qué hago con una venta rechazada?** El cliente ya pagó. Pruebe "Reintentar"; si no hay forma, "Descartar" (ver «Descartar una
venta rechazada»).

**El punto de venta muestra "Actualización disponible". ¿Qué hago?** Pulse "Actualizar ahora" cuando no haya una venta en curso.

**Un producto no se puede vender: dice que no tiene precio.** Cárguele el precio en "Precios" en la lista que se usa.

**Vendimos con stock en 0. ¿Es un error?** No: el sistema deja vender y deja el stock en negativo. Corríjalo con un ajuste o un
conteo (ver «Stock negativo»).

**Alguien olvidó su contraseña.** El dueño la restablece en "Usuarios". Si es un encargado, solo el dueño puede hacerlo.

**¿Se puede cobrar en dólares?** No. Se cobra siempre en Bs. El dólar solo sirve para fijar precios.

## Si aparece este mensaje

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| "No tienes permiso para esta operación. Pídele a un encargado que la haga." | Su rol no puede hacerlo. | Pídalo al dueño o al encargado. |
| "No tienes permiso para esto. Pasadas 24 horas de la venta, anular o devolver exige el permiso de devolución fuera de plazo." | La venta pasó de 24 horas. | Solo quien tiene permiso de devolución fuera de plazo (dueño y encargado) puede continuar. |
| "La caja está cerrada. Una venta de una caja cerrada solo se devuelve, con la caja abierta de un equipo." | La venta es de una caja ya cerrada. | Abra una caja en el punto de venta y use "Devolver". |
| "La venta ya tiene devoluciones y no se puede anular. Devuelve lo que falte." | Ya se devolvió parte. | Use "Devolver" para lo que falta. |
| "La venta está anulada: no admite devolución." | Ya se anuló. | No hay nada que devolver. |
| "El pago QR de esta venta fue rechazado: solo se puede devolver lo cobrado." | Ese QR nunca llegó a la cuenta. | Devuelva solo lo que sí se cobró. |
| "La caja de la venta no tiene efectivo suficiente para reponer lo cobrado. Repón efectivo con un ingreso." | Al anular, el dinero sale de la caja de esa venta y no alcanza. | Registre un ingreso en esa caja y repita. |
| "La caja no tiene efectivo suficiente para esta devolución. Repón efectivo con un ingreso o usa otra caja." | El cajón elegido no tiene ese dinero. | Registre un ingreso o elija otra caja. |
| "Esa venta es una orden de lavandería: anúlala desde la orden." | La venta nació de una orden. | Anule desde "Órdenes". |
| "La orden no puede pasar a ese estado." | Los estados avanzan de a un paso. | Revise el estado actual. |
| "Esa venta completó una reserva: no se puede anular ni devolver desde el sistema." | No tiene reverso automático. | Consulte con el dueño. |
| "Esa venta tiene un crédito: no se puede anular ni devolver desde el sistema." | No tiene reverso automático. | Consulte con el dueño. |
| "No hay efectivo suficiente en la caja para esa operación." | En el punto de venta, el gasto o retiro supera el efectivo. | Registre un monto menor o un ingreso antes. |
| "Esta operación necesita conexión. Revisa la red y vuelve a intentar." | Falta internet. | Revise internet y repita. |
| "Sin conexión con el servidor. Revisa la red y vuelve a intentar." / "No pudimos conectar. Intenta de nuevo." | Falta internet. | Revise internet y repita. |
| "No se pudo completar la operación. Intenta de nuevo." | Fallo no identificado. | Repita. Si sigue, avise al soporte. |
| "Ya existe un cliente con ese documento. Búscalo y selecciónalo." | El CI o NIT ya está cargado. | Busque al cliente por su documento y úselo. |
| "Un producto del carrito ya no tiene precio en esa lista (contado o crédito)." | Falta el precio. | Cárguelo en "Precios". |
| "El descuento supera el tope de N %." | El descuento pasa el máximo. | Baje el descuento, o pida al dueño subir el tope en "Descuento". |
| "El descuento supera el tope permitido." | Lo rechazó el servidor por lo mismo. | Baje el descuento, o pida al dueño subir el tope en "Descuento". |
| "La inicial es menor al mínimo del negocio. Sube la inicial." | La inicial no llega al mínimo. | Suba la inicial, o cambie el mínimo en "Parámetros del crédito". |
| "El pago supera el saldo del crédito." | Se quiso cobrar de más. | Cobre solo el saldo que falta. |
| "No hay stock suficiente para reservar esa cantidad en este equipo." | No hay tanto para apartar. | Registre la entrada o reserve menos. |
| "La reserva ya no está activa: se completó o se canceló." | La reserva cambió. | Recargue la lista de reservas. |
| "Esta operación ya se registró con otros datos. Reinicia la venta." | Un número de operación ya se usó. | Reinicie la venta y revise el resultado antes de repetir. |
| "Alguna de las series ya está registrada o está repetida en la lista." | Hay series repetidas. | Revise las series y quite las repetidas. |
| "Las series disponibles no pueden superar el stock de esa ubicación. Registra la entrada primero o carga menos series." | Hay más series que stock. | Registre la entrada primero. |
| "Son demasiados ítems a la vez. Divide el lote." | La carga es muy grande. | Divida la carga o el reporte en partes más chicas. |
| "El pago supera lo que se le debe al proveedor." | Se quiso pagar de más. | Pague como máximo la deuda actual. |
| "Ese crédito ya tiene pagos (o ya no está activo): no se puede anular." | Un saldo inicial con pagos no se anula. | No se anula. |
| "Solo un dueño del negocio puede asignar o modificar a un dueño o a un encargado." | Falta permiso. | Pídalo a un dueño. |
| "Es el único dueño activo de uno de sus negocios: nombra o reactiva a otro dueño antes de desactivarlo." | Quedaría sin dueño. | Nombre otro dueño primero. |
| "No puedes cambiar tu propio rol ni quitarte a ti mismo." | No se permite. | Pídalo a otro dueño. |
| "Es el último negocio de esta cuenta, no se puede quitar. Desactívala en su lugar." | La persona quedaría sin negocio. | Use "Desactivar". |
| "Una compra de productos con serie no se puede anular." | Esa compra no se anula. | Corrija con una salida o ajuste. |
| "Ya no hay stock suficiente en la ubicación para deshacer la compra: parte se vendió o se movió." | El stock ya no alcanza. | No se puede anular esa compra. |
| "La compra tiene pagos al proveedor o la deuda quedaría en negativo. Anula primero el último pago del proveedor." | Hay pagos sin anular. | Anule antes el último pago. |
| "Solo se puede anular el último pago del proveedor; ya hay uno más reciente. Recarga la página." | Hay un pago más nuevo. | Recargue y anule el más reciente. |
| "Ese pago es de una compra al contado: se revierte anulando la compra, no el pago." | Pago de compra al contado. | Anule la compra. |
| "Solo se puede anular el último pago del crédito. Recarga la página." | Hay un pago más nuevo. | Recargue y anule el último. |
| "La caja elegida no tiene efectivo suficiente para devolver ese pago. Elige otra caja." | Sin efectivo en esa caja. | Elija otra caja abierta. |
| "Hay montos inválidos. No se guardó nada." | Algún precio tiene más de 2 decimales. | En "Precios", revise las filas que cambió. |
| "Ya hay un dispositivo con ese prefijo en este negocio." | Prefijo repetido. | Elija otro prefijo. |
| "Ya existe una cuenta con ese correo." | El correo ya tiene cuenta. | Use "Agregar persona de otro negocio". |
| "La contraseña necesita al menos 8 caracteres, con letras y dígitos." | Contraseña muy corta o simple. | Escriba una más larga, con letras y números. |
| "Tu sesión terminó. Vuelve a ingresar." | La sesión venció. | Inicie sesión de nuevo. |
| "Algo salió mal de nuestro lado. Intenta de nuevo." | Fallo del sistema. | Repita. Si sigue, avise al soporte. |

## Palabras que usa el sistema

- **Arqueo:** conteo del efectivo de la caja al cerrarla, comparado con lo esperado.
- **Caja:** sesión de trabajo de un equipo, con efectivo inicial, movimientos y cierre.
- **Conteo físico:** contar lo que hay en el estante y comparar con el sistema.
- **Crédito:** venta con inicial y el resto en cuotas mensuales con interés.
- **Kardex:** historial de movimientos de un producto. No se edita.
- **Lista de precios:** columna de precios (Contado, Crédito, Mayorista, Mínimo; en lavandería, Normal y Express).
- **Lote:** partida de mercadería del frial, con fecha de vencimiento.
- **Merma:** pérdida de carne en el frial, anotada en kilos.
- **Negocio activo:** el negocio cuyos datos muestra el panel.
- **Reconciliación:** pantalla que reúne lo que hay que revisar: ventas sin conexión, QR pendiente, caja por revisar y stock
  negativo.
- **Reserva:** producto apartado con un anticipo.
- **Tope de descuento:** porcentaje máximo de descuento sobre una venta.
