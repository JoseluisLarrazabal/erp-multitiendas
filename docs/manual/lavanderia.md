# Manual del empleado de lavandería

Este manual es para quien atiende en la lavandería: recibe la ropa, cobra, avanza las órdenes y entrega. Con él podrá entrar al sistema, abrir la caja, crear una orden, seguirla hasta la entrega y cerrar la caja.

Léalo en este orden la primera vez: «Su día en 5 pasos» y «Conozca la pantalla». Después úselo como consulta. Los textos entre comillas son los que aparecen en la pantalla.

## Su día en 5 pasos

1. **Entrar.** Abra la aplicación, escriba su correo y su contraseña y elija su equipo (ver «Entrar y elegir el equipo»).
2. **Abrir la caja.** Cuente el efectivo del cajón y regístrelo (ver «Abrir la caja»). Sin caja abierta no se puede cobrar.
3. **Recibir la ropa.** Cree la orden en "Nueva orden", cobre y entregue la boleta (ver «Crear una orden nueva»).
4. **Seguir y entregar.** En "Órdenes", avance el estado y entregue la ropa cuando esté lista (ver «Seguir las órdenes» y «Entregar una orden»).
5. **Cerrar la caja.** Al terminar, cuente el efectivo y ciérrela (ver «Cerrar la caja»).

## Conozca la pantalla

Esta es la pantalla de la lavandería con la caja abierta. Con la caja cerrada solo se ve "Abrir caja" (ver «Abrir la caja»).

<!-- captura: lav-pantalla | /pos, empleado de lavandería, equipo L1, caja abierta, pestaña "Nueva orden" con 1 servicio en el carrito y cliente elegido | marcas: 1=texto "Equipo ... caja abierta" y botón "Cambiar equipo", 2=pestañas "Nueva orden" y "Órdenes", 3=campo de búsqueda de servicios, 4=panel "Venta actual" con el servicio, 5=selector "Cliente:", 6=bloque "Datos de la orden", 7=Total, 8=botón "Cobrar" | viewport: 1280x800 -->
![Pantalla de la lavandería con sus zonas numeradas](img/lav-pantalla.png)

1. **Equipo y caja.** Dice en qué equipo está y si la caja está abierta.
2. **Pestañas.** "Nueva orden" sirve para recibir ropa. "Órdenes" lista las órdenes activas para seguirlas y entregarlas.
3. **Búsqueda de servicios.** Aquí se escribe el nombre del servicio.
4. **Venta actual.** El servicio o los servicios de la orden, con su cantidad y precio.
5. **Cliente.** En la lavandería es obligatorio.
6. **Datos de la orden.** Express, prendas, casillero, fecha prometida y nota.
7. **Total.** Lo que paga el cliente.
8. **Cobrar.** Abre la ventana de cobro. También se abre con la tecla F2.

"Consulta rápida" muestra los precios sin crear una orden. "Caja" abre los movimientos y el cierre.

## Primer ingreso

### Entrar y elegir el equipo

Para qué sirve: identificarse y decirle al sistema desde qué caja trabaja.

Abra la aplicación instalada, o la dirección web que le dio el encargado, en Chrome o Edge (en el celular, Chrome de Android). Firefox no está soportado.

1. Escriba su correo en "Correo".
2. Escriba su contraseña en "Contraseña".
3. Pulse "Ingresar".

<!-- captura: login | /login, formulario vacío | marcas: 1=campo "Correo", 2=campo "Contraseña", 3=botón "Ingresar" | viewport: 1280x800 -->
![Pantalla de ingreso](img/login.png)

Si el negocio tiene varios equipos, aparece "¿En qué equipo estás?":

1. Pulse el suyo, por ejemplo L1.

<!-- captura: pos-elegir-equipo | /pos, vendedor de un negocio con 2 equipos, sin equipo elegido | marcas: 1=botón del equipo propio (nombre y prefijo entre paréntesis) | viewport: 1280x800 -->
![Elegir el equipo](img/pos-elegir-equipo.png)

::: bueno-saber
- El equipo fija la ubicación, la numeración de las boletas y la caja. Queda guardado en este navegador.
- La lavandería tiene su propia caja, separada de la tienda. Todo se cobra en bolivianos (Bs).
- Para cambiar de equipo pulse "Cambiar equipo". No se puede sin internet ni con operaciones sin enviar.
:::

::: si-falla
- Si dice "Este negocio no tiene equipos registrados. Pide a quien administra los usuarios que registre uno en el panel.", avise al encargado.
- Si no recuerda su contraseña, pida al encargado o al dueño que se la restablezca.
:::

### Instalar la aplicación en el equipo

1. Abra la dirección del punto de venta en Chrome o Edge.
2. Use la opción de instalar del navegador (en la computadora, en la barra de direcciones; en el celular, en el menú, como agregar a la pantalla principal).
3. Confirme. El icono queda en el escritorio o en la pantalla del celular.

### Cambiar su contraseña

1. Pulse "Cambiar contraseña" (está junto a "Cerrar sesión", arriba).
2. Escriba la "Contraseña actual".
3. Escriba la "Contraseña nueva" y repítala en "Repite la contraseña nueva".
4. Pulse "Cambiar contraseña" en la ventana.

<!-- captura: pos-cambiar-clave | /pos, vendedor, ventana "Cambiar contraseña" abierta con los tres campos vacíos | marcas: 2=campo "Contraseña actual", 3=campo "Contraseña nueva", 3=campo "Repite la contraseña nueva", 4=botón "Cambiar contraseña" | viewport: 1280x800 -->
![Cambiar la contraseña](img/pos-cambiar-clave.png)

::: bueno-saber
- La contraseña inicial se la entregan en persona y no se vuelve a mostrar. No la comparta.
- Debe tener 8 caracteres o más, con letras y números. Cambiarla necesita internet.
:::

## Caja

### Abrir la caja

Para qué sirve: dejar registrado con cuánto efectivo empieza el día.

1. Cuente el efectivo que hay en el cajón.
2. Escriba el monto en "Efectivo inicial (Bs)". Ejemplo: 100 o 100,50.
3. Pulse "Abrir caja".

<!-- captura: lav-caja-cerrada | /pos, empleado de lavandería, equipo L1, caja cerrada (recién elegido el equipo) | marcas: 2=campo "Efectivo inicial (Bs)", 3=botón "Abrir caja" | viewport: 1280x800 -->
![Caja cerrada: solo se ve Abrir caja](img/lav-caja-cerrada.png)

::: bueno-saber
- Con la caja cerrada solo se ve el formulario "Abrir caja"; la recepción, "Cobrar" y F2 no actúan hasta abrirla.
- Cada equipo tiene una sola caja abierta a la vez.
- La caja se puede abrir sin internet: se envía al volver la conexión. La primera vez que se usa un equipo hay que abrirla con internet, para bajar el catálogo.
:::

::: si-falla
Si dice "Este equipo ya tiene una caja abierta.", no abra otra. Si dice "Escribe un monto válido, por ejemplo 100 o 100,50.", escriba solo números.
:::

## Órdenes

### Crear una orden nueva

Para qué sirve: recibir la ropa y cobrarla. **Se cobra el total al recibir la ropa.**

1. Entre a la pestaña "Nueva orden".
2. **Agregue los servicios.** Escriba el nombre del servicio en "Código, nombre o marca (Enter agrega)" y pulse Enter, o pulse "Agregar" en el resultado.
3. **Corrija la cantidad** en el carrito: kilos o piezas, según cómo se cobre ese servicio. El precio no se elige por línea: lo fija el interruptor "Express" del paso 5 (precio normal, o exprés si está activo). En "Consulta rápida" esos precios se ven como "Normal" y "Exprés".
4. **Elija el cliente. Es obligatorio.** Pulse "Elegir" y busque por "Nombre o documento", o pulse "Nuevo cliente" y llene "Nombre", "CI o NIT" y "Teléfono". Mientras diga "Falta elegir", no se puede cobrar.
5. **Complete "Datos de la orden":**
   - "Express": active si el cliente pidió servicio urgente. Cobra el precio exprés.
   - "Prendas": la cantidad de prendas, de 1 a 999.
   - "Casillero (opcional)": hasta 20 caracteres.
   - "Fecha prometida": el día de entrega. No puede ser anterior a hoy.
   - "Nota (opcional)": hasta 500 caracteres. Anote cualquier detalle, como una prenda dañada, manchada o perdida.
6. **Cobre.** Pulse "Cobrar" o F2 (ver «Cobrar la orden»).
7. **Entregue la boleta** (ver «Imprimir la boleta»).

<!-- captura: lav-nueva-orden | /pos, empleado de lavandería, equipo L1, caja abierta, pestaña "Nueva orden" con 1 servicio por kilo con 3 kg, cliente de práctica elegido y "Datos de la orden" completos | marcas: 1=pestaña "Nueva orden", 2=campo de búsqueda de servicios, 3=campo de cantidad del servicio, 4=selector "Cliente:", 5=interruptor "Express", 5=campo "Prendas", 5=campo "Casillero (opcional)", 5=campo "Fecha prometida", 5=campo "Nota (opcional)", 6=botón "Cobrar" | viewport: 1280x800 -->
![Nueva orden con sus datos](img/lav-nueva-orden.png)

::: bueno-saber
- Los precios de los servicios (por kilo, por prenda, planchado, recargo exprés y cobro mínimo) los carga el negocio en el sistema. Si un servicio no tiene precio, no se puede vender: avise al encargado.
- Por ahora el daño o la pérdida de una prenda se registra solo como nota en la orden; está por confirmar con el dueño.
- Por ahora la lavandería no maneja saldos por cobrar: se cobra todo al recibir y entregar la ropa no revisa el pago; está por confirmar con el dueño.
- En la lavandería solo se venden servicios.
:::

::: si-falla
- Si dice "Indica cuántas prendas son (de 1 a 999).", corrija "Prendas".
- Si dice "La fecha prometida no puede ser anterior a hoy.", elija otra fecha.
- Si dice "El casillero admite hasta 20 caracteres." o "La nota admite hasta 500 caracteres.", acorte el texto.
:::

### Descuentos

El empleado de lavandería sí puede dar descuentos, dentro del tope fijado por el negocio.

- El descuento de un servicio se escribe en "Desc. producto" (solo en Bs).
- El de toda la orden se escribe en "Descuento general (toda la venta)", con los botones "Bs" o "%". Se reparte entre los servicios según su importe.
- Si lo supera, aparece "El descuento supera el tope de N %."

::: bueno-saber
Por ahora el tope arranca en 0 %: nadie descuenta hasta que el dueño fije el tope. Mientras tanto aparece "Los descuentos están desactivados (tope 0 %). Un encargado puede configurarlo."
:::

### Cobrar la orden

1. Pulse "Cobrar" o F2. Se abre "Cobrar venta" con el total.
2. Según cómo pague el cliente:
   - **Efectivo:** escriba "Efectivo recibido (Bs)" y vea el "Vuelto".
   - **QR:** pulse "Todo QR" y marque "Confirmo que recibí Bs … por QR en mi cuenta." solo después de ver el pago en su celular.
   - **Mixto:** escriba el monto del QR en "Pago por QR (Bs)". El efectivo se ajusta solo.
3. Pulse "Confirmar cobro".
4. Para corregir algo antes de cobrar, pulse "Volver".

<!-- captura: lav-cobro | /pos, empleado de lavandería, equipo L1, caja abierta, orden con 1 servicio y cliente elegido, ventana "Cobrar venta" abierta con efectivo recibido mayor al total | marcas: 1=Total de la ventana, 2=campo "Efectivo recibido (Bs)", 2="Vuelto", 2=campo "Pago por QR (Bs)" y botón "Todo QR", 3=botón "Confirmar cobro", 4=botón "Volver" | viewport: 1280x800 -->
![Ventana de cobro](img/lav-cobro.png)

::: cuidado
Marque la confirmación del QR solo después de ver el pago en su celular. Si no está seguro de que la orden quedó registrada, no cobre otra vez: revise la pestaña "Órdenes" y avise al encargado.
:::

### Imprimir la boleta

Para qué sirve: el cliente necesita la boleta para retirar su ropa.

1. Al terminar sale la boleta ("BOLETA") con el número de la orden, por ejemplo L1-000123, el cliente, las prendas, el casillero y la entrega.
2. Elija el tamaño del papel: "Ticket 80 mm" o "A4".
3. Pulse "Imprimir".
4. Pulse "Nueva orden" para seguir.

<!-- captura: lav-boleta | /pos, empleado de lavandería, boleta de una orden recién cobrada | marcas: 1=mensaje "Orden ... registrada", 1=la boleta con su número, 2=botones "Ticket 80 mm" y "A4", 3=botón "Imprimir", 4=botón "Nueva orden" | viewport: 1280x800 -->
![Boleta lista para imprimir](img/lav-boleta.png)

::: bueno-saber
- El NIT y los demás datos del negocio salen en la boleta solo si el dueño los cargó en "Datos del negocio".
- Por ahora la lavandería no tiene impresora; está por confirmar con el dueño. Si no se puede imprimir, se usa el talonario de siempre y se anota el número de la boleta.
- Una boleta guardada en el equipo que no se imprimió no se puede reimprimir después. Imprímala al cobrar.
:::

### Seguir las órdenes

Para qué sirve: ver las órdenes activas y avanzar su estado a medida que la ropa avanza.

1. Entre a la pestaña "Órdenes".
2. Para encontrar una orden, escriba en "Número o cliente", por ejemplo L1-000123 o el nombre.
3. Cada orden muestra su estado, "Express" si lo es, el casillero y la fecha prometida. Si la fecha ya pasó dice "atrasada".
4. Pulse el botón del siguiente paso.

<!-- captura: lav-ordenes | /pos, empleado de lavandería, caja abierta, pestaña "Órdenes" con 3 órdenes: una Recibida, una En lavado, una Lista (una atrasada) | marcas: 1=pestaña "Órdenes", 2=campo "Número o cliente", 3=estado de una orden, 3=etiqueta "Express", 3=aviso "atrasada", 4=botón "Pasar a En lavado", 4=botón "Entregar" de la orden Lista | viewport: 1280x800 -->
![Lista de órdenes](img/lav-ordenes.png)

Los estados son "Recibida", "En lavado", "Lista" y, al final, "Entregada".

| Si la orden está | Botones |
|---|---|
| Recibida | "Pasar a En lavado" |
| En lavado | "Pasar a Lista" o "Volver a Recibida" |
| Lista | "Entregar" o "Volver a En lavado" |

::: bueno-saber
- La pestaña "Órdenes" necesita internet: "Las órdenes necesitan conexión."
- Solo se avanza o se retrocede un paso. Otros saltos se rechazan con "La orden no puede pasar a ese estado."
- Cada cambio queda registrado con el nombre de quien lo hizo.
- Buscar por número de boleta funciona siempre. Buscar por cliente distingue tildes: escriba el nombre con sus tildes o busque por número.
- Una orden que queda "Lista" más de 30 días aparece en el panel del encargado como "sin recoger". Es un aviso: qué hacer con la ropa lo decide una persona.
:::

### Entregar una orden

1. En "Órdenes", busque la orden y pulse "Entregar". Solo se entrega cuando está "Lista".
2. En "Quién retira", escriba el nombre de la persona que retira.
3. En "Documento de retiro", elija:
   - "Con boleta": la persona presenta la boleta.
   - "Con carnet": si perdió la boleta. Escriba el número en "Documento"; es obligatorio.
4. Pulse "Entregar".

<!-- captura: lav-entregar | /pos, empleado de lavandería, pestaña "Órdenes", diálogo "Entregar" de una orden Lista con "Quién retira" escrito, "Con carnet" elegido y "Documento" escrito | marcas: 2=campo "Quién retira", 3=opciones "Con boleta" y "Con carnet", 3=campo "Documento" (aparece con carnet), 4=botón "Entregar" | viewport: 1280x800 -->
![Entregar una orden](img/lav-entregar.png)

::: cuidado
Revise que las prendas coincidan con la boleta antes de entregar. Una orden entregada no se anula; si hay un problema, el encargado registra una devolución.
:::

::: si-falla
Si dice "Escribe quién retira." o "Escribe el documento de quien retira.", complete el campo que falta.
:::

### Anular una orden

El empleado **no puede anular**: el botón "Anular" no aparece en su pantalla. Avise al encargado. Para que usted sepa qué pasa:

- El encargado escribe el motivo de la anulación y pulsa "Anular orden".
- Si la caja de la orden sigue abierta, el efectivo vuelve a esa caja.
- Si la caja ya se cerró, no se toca el dinero: el encargado registra una devolución en Ventas.
- Si la caja de la orden sigue abierta, el sistema no deja anular en dos casos: si pasaron más de 24 horas desde la venta y quien anula no tiene el permiso de devolución fuera de plazo, o si en la caja no hay efectivo suficiente para devolver. Entonces la orden no se cancela; recién se puede anular cuando la caja se cierre, y sin mover dinero.
- La anulación no se puede deshacer.

## Caja durante el día

### Movimientos de caja: ingreso, gasto y retiro

1. Pulse "Caja".
2. En "Movimientos de caja", elija en "Tipo": "Ingreso", "Gasto" o "Retiro".
3. Escriba el "Monto (Bs)", mayor a 0, y el "Motivo" (hasta 200 caracteres). Ambos son obligatorios.
4. Pulse "Registrar movimiento".
5. Pulse "Volver a vender" para seguir.

<!-- captura: lav-movimiento-caja | /pos, empleado de lavandería, equipo L1, caja abierta, modo "Caja", tipo "Gasto" con monto 25 y motivo "Bolsas" escritos | marcas: 1=botón de modo "Caja", 2=selector "Tipo", 3=campo "Monto (Bs)", 3=campo "Motivo", 4=botón "Registrar movimiento", 5=botón "Volver a vender" | viewport: 1280x800 -->
![Registrar un movimiento de caja](img/lav-movimiento-caja.png)

::: bueno-saber
Los movimientos se pueden registrar sin internet. Un gasto o retiro no puede ser mayor al efectivo de la caja: dice "No hay efectivo suficiente en la caja para esa operación."
:::

### Cerrar la caja

Para qué sirve: terminar el día contando el efectivo y comparándolo con lo que el sistema espera (arqueo).

1. Pulse "Caja".
2. Cuente todo el efectivo del cajón, incluido el monto con el que abrió la caja. Si pagó algo con plata del cajón, regístrelo antes como gasto en "Caja". El sistema no muestra cuánto debería haber: así el conteo es ciego.
3. Escriba el monto en "Efectivo contado (Bs)".
4. Pulse "Cerrar caja" y confirme en "¿Cerrar la caja de …?". Para volver, pulse "Seguir en caja".
5. Lea el resultado y pulse "Listo".

<!-- captura: lav-cerrar-caja | /pos, empleado de lavandería, equipo L1, caja abierta con 1 orden cobrada en efectivo, modo "Caja", "Efectivo contado (Bs)" escrito, sin la ventana de confirmación | marcas: 1=botón de modo "Caja", 3=campo "Efectivo contado (Bs)", 4=botón "Cerrar caja" | viewport: 1280x800 -->
![Cerrar la caja](img/lav-cerrar-caja.png)

<!-- captura: lav-cierre-resultado | /pos, empleado de lavandería, equipo L1, caja recién cerrada con una diferencia | marcas: 1="Efectivo inicial", 2="Ventas y movimientos en efectivo", 3="Efectivo esperado", 4="Efectivo contado", 5=línea de la diferencia ("Sin diferencia", "Sobrante" o "Faltante"), 6="Cobrado por QR (neto)", 7=botón "Listo" | viewport: 1280x800 -->
![Resultado del cierre](img/lav-cierre-resultado.png)

En el resultado:

1. "Efectivo inicial": el monto con el que abrió la caja.
2. "Ventas y movimientos en efectivo": lo que entró o salió del cajón desde la apertura (ventas, ingresos, gastos y retiros).
3. "Efectivo esperado": inicial más movimientos, lo que el sistema calculó que debería haber en el cajón.
4. "Efectivo contado": lo que usted escribió.
5. La diferencia: "Sin diferencia", "Sobrante" o "Faltante".
6. "Cobrado por QR (neto)": lo cobrado por QR en esta caja.
7. "Listo": cierra el resultado.

::: bueno-saber
- Cerrar la caja necesita internet y que no queden operaciones sin enviar.
- Después del cierre no se pueden registrar más órdenes ni movimientos en esa sesión.
- Una orden o un movimiento rechazado no impide cerrar: la pantalla avisa "Hay N operaciones rechazadas sin resolver…". Avise al encargado. El efectivo de una orden rechazada no cuenta en el esperado y aparece como diferencia.
:::

::: cuidado
El cierre no se puede deshacer ni cambiar. Si lo repite con el mismo monto da el mismo resultado; con otro monto, da error.
:::

::: si-falla
Si dice "Hay operaciones sin enviar, una apertura de caja rechazada o cobros sin confirmar en este equipo. Resuélvelos antes de cerrar la caja.", vuelva a tener internet y espere a que se envíen. Si hay una apertura rechazada, avise al encargado.
:::

## Cuando algo no sale como siempre

### Sin conexión

Si se corta internet, **se siguen recibiendo órdenes**. Arriba aparece la barra "Sin conexión. Catálogo de hace …. Lo registrado se enviará al volver la red. Cerrar sesión necesita conexión."

<!-- captura: lav-sin-conexion | /pos, empleado de lavandería, caja abierta, sin conexión simulada, orden recién cobrada guardada en el equipo | marcas: 1=barra "Sin conexión…", 2=aviso de operaciones "sin enviar", 3=mensaje "guardada en este equipo" de la boleta | viewport: 1280x800 -->
![Barra de sin conexión en la lavandería](img/lav-sin-conexion.png)

1. Barra "Sin conexión…": el equipo no tiene internet.
2. Aviso de operaciones "sin enviar": las órdenes guardadas en el equipo que esperan la red.
3. Mensaje "guardada en este equipo" de la boleta de la orden recién cobrada.

**Sin internet se puede:**

- Abrir la caja.
- Crear una orden y cobrarla. La orden queda "guardada en este equipo. Se enviará al volver la conexión." Arriba se ve cuántas están sin enviar; se envían solas al volver la red.
- Registrar ingresos, gastos y retiros.

**Sin internet NO se puede:**

- Ver la pestaña "Órdenes", cambiar el estado de una orden ni entregarla.
- Cerrar la caja.
- Cerrar sesión, cambiar de equipo o de negocio.
- Buscar o crear clientes. En su lugar, la pantalla dice "Sin conexión: escribe los datos del cliente." Escriba "Nombre" (obligatorio) y "Teléfono (opcional)". Después no se puede vincular con un cliente registrado.

::: bueno-saber
- **QR sin internet:** no se puede comprobar. El pago queda como "QR pendiente de verificar" y el encargado lo confirma después. Mire igual su celular antes de recibir la ropa.
- El número de la boleta puede cambiar al enviarse, si choca con otro. Vale la boleta que ya entregó.
- Si pasan más de 72 horas sin conectar el equipo, deja de vender hasta conectarse e iniciar sesión. Lo pendiente no se pierde.
- Si aparece "Tu sesión caducó. La venta en pantalla no se pierde: inicia sesión…", inicie sesión de nuevo.
- Si entra otra cuenta del mismo negocio, lo pendiente del turno anterior se envía igual y queda marcado como "Enviada desde otra cuenta".
- Durante las primeras semanas se usan el sistema y el cuaderno a la vez. Hasta que el dueño avise que terminó esa etapa, el cuaderno es el registro oficial: anote también allí cada orden.
:::

::: cuidado
No borre los datos del navegador ni limpie el equipo mientras haya órdenes sin enviar: se perderían. Antes, cierre la caja y espere a que no quede nada sin enviar.
:::

### Operaciones rechazadas

Si el servidor rechaza una operación guardada en el equipo, aparece "N operaciones rechazadas al enviar" (o "1 operación rechazada al enviar") con el motivo y el botón "Reintentar".

1. Lea el motivo y pulse "Reintentar" si el problema ya se arregló.
2. Si sigue rechazada, **no la descarte.** Avise al encargado.

::: cuidado
Para descartar una operación rechazada, avise al encargado. El cliente ya pagó y descartar no se deshace. Pasados 30 días del cierre de esa caja, una venta rechazada ya no se puede reintentar, solo descartar.
:::

### Actualizar el punto de venta

Cuando hay una versión nueva, el sistema se actualiza solo al abrirlo si nadie tocó la pantalla y no hay nada pendiente. Si no, aparece "Actualización disponible".

1. Termine la orden en curso.
2. Pulse "Actualizar ahora". La página se recarga.
3. Si hay una orden armada, el sistema pide confirmar con "Descartar y actualizar".

::: bueno-saber
- Con operaciones sin enviar o rechazadas no se puede actualizar hasta resolverlas.
- La primera vez después de esta entrega, cada equipo necesita pulsar "Actualizar ahora" una vez; desde la siguiente se actualiza solo.
- Con dos pestañas abiertas, una puede quedar vieja: recárguela cuando aparezca "La aplicación se actualizó en otra pestaña."
:::

## Qué puede y qué no puede hacer el empleado

| Puede | No puede (lo hace el encargado o el dueño) |
|---|---|
| Crear órdenes y cobrarlas | Anular una orden |
| Avanzar el estado de una orden y entregarla | Devolver una venta |
| Dar descuentos, dentro del tope del negocio | Registrar el consumo de insumos (detergente, bolsas, ganchos); por ahora, está por confirmar con el dueño |
| Abrir y cerrar su caja; registrar ingresos, gastos y retiros | Cambiar precios de los servicios, usuarios ni equipos |
| Cambiar su propia contraseña | Descartar una operación rechazada |
| | Ver costos ni ganancias |

Si necesita algo de la columna derecha, pídalo al encargado.

## Preguntas frecuentes

**¿Puedo recibir ropa sin internet?**
Sí. La orden se guarda y se envía sola. Lo que no puede hacer sin internet es ver «Órdenes», cambiar estados o entregar.

**El cliente perdió su boleta. ¿Cómo entrego?**
Pulse "Entregar", elija "Con carnet" y escriba el número del documento.

**¿Puedo anular una orden mal cargada?**
No. Avise al encargado.

**El cliente no tiene datos registrados. ¿Qué hago?**
En la lavandería el cliente es obligatorio. Pulse "Nuevo cliente". Sin internet, escriba el nombre y el teléfono a mano.

**¿Cómo marco una prenda dañada o perdida?**
Anótelo en "Nota (opcional)" de la orden. Por ahora no hay otro registro; está por confirmar con el dueño.

**¿Dónde descuento el detergente o las bolsas que uso?**
Eso lo registra el encargado, por ahora; está por confirmar con el dueño si lo hará el empleado.

**¿Por qué no puedo cerrar la caja?**
Hay operaciones sin enviar. Espere a tener internet.

## Si aparece este mensaje

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| "No tienes permiso para esta operación. Pídele a un encargado que la haga." | Su rol no tiene ese permiso (por ejemplo, anular). | Llame al encargado. |
| "Hay datos inválidos. Revisa el carrito, las cantidades y las series." | Algo de la orden está mal. | Revise las cantidades de los servicios y "Datos de la orden". |
| "Esta operación ya se registró con otros datos. Reinicia la venta." | Ese intento ya existe con otros datos. | Confirme con el encargado que la anterior no quedó registrada y arme la orden otra vez. |
| "La caja de este equipo está cerrada. Ábrela para vender." | No hay caja abierta. | Abra la caja con "Efectivo inicial (Bs)". |
| "Este equipo ya tiene una caja abierta." | Quiso abrir una segunda caja. | No abra otra. |
| "No hay efectivo suficiente en la caja para esa operación." | El gasto o retiro supera el efectivo. | Registre un monto menor o avise al encargado. |
| "Un producto del carrito ya no tiene precio en esa lista (contado o crédito)." | Un servicio perdió su precio. | Quítelo y avise al encargado. |
| "El descuento supera el tope de N %." / "El descuento supera el tope permitido." | El descuento pasa el tope. | Baje el descuento. |
| "El número de nota ya existe." | Choque de numeración. | Reintente. Si se repite, avise al encargado. |
| "Ya existe un cliente con ese documento. Búscalo y selecciónalo." | El CI o NIT ya está registrado. | Use "Elegir" y búsquelo. |
| "La orden no puede pasar a ese estado." | Solo se avanza o se vuelve un paso. | Revise el estado actual de la orden. |
| "Esa venta es una orden de lavandería: anúlala desde la orden." | La anulación se hace desde la orden. | Avise al encargado. |
| "No se pudo guardar la venta en este equipo, así que no se cobró. Revisa el espacio y los permisos del navegador, o recarga la página." | El equipo no pudo guardar la venta. | La orden no se registró. Avise al encargado antes de recargar: puede faltar espacio en el equipo. |
| "Esta operación necesita conexión. Revisa la red y vuelve a intentar." | Esa tarea no funciona sin internet. | Espere a que vuelva la red. |
| "Sin conexión con el servidor. Revisa la red y vuelve a intentar." / "No pudimos conectar. Intenta de nuevo." | No hay comunicación. | Revise el wifi o los datos y reintente. |
| "No se pudo completar la operación. Intenta de nuevo." | Falló sin causa conocida. | Reintente. Si se repite, avise al encargado y no cobre de nuevo sin verificar. |
| "Hay operaciones sin enviar, una apertura de caja rechazada o cobros sin confirmar en este equipo. Resuélvelos antes de cerrar la caja." | Hay algo pendiente. | Espere el envío. Si hay apertura rechazada, avise al encargado. |
| "Hay N operaciones rechazadas sin resolver…" | Hay órdenes rechazadas. | No impide cerrar. Avise al encargado. |
| "Escribe quién retira." / "Escribe el documento de quien retira." | Falta un dato de la entrega. | Complete "Quién retira" y, con carnet, "Documento". |
| "Indica cuántas prendas son (de 1 a 999)." | "Prendas" está vacío o mal. | Escriba un número de 1 a 999. |
| "La fecha prometida no puede ser anterior a hoy." | Fecha pasada. | Elija otra fecha. |
| "Escribe el nombre del cliente." | Sin internet falta el nombre. | Escriba "Nombre". |
| "Hace más de 72 horas que este equipo no se conecta…" | El equipo estuvo mucho sin internet. | Conéctelo e inicie sesión. Lo pendiente no se pierde. |

## Palabras que usa el sistema

- **Equipo:** la caja o puesto de trabajo, con su prefijo (por ejemplo L1) y su numeración de boletas.
- **Caja:** el dinero del cajón del equipo, desde que se abre hasta que se cierra.
- **Arqueo:** contar el efectivo y compararlo con lo que el sistema espera. Es ciego: no se muestra el esperado hasta cerrar.
- **Orden:** el pedido de un cliente, con su boleta, sus servicios y su estado.
- **Boleta:** el comprobante de la orden; el cliente la necesita para retirar su ropa. No es una factura.
- **Express:** servicio urgente, con precio exprés.
- **Casillero:** el lugar donde se guarda la ropa de la orden.
- **Cola o "sin enviar":** órdenes guardadas en el equipo que esperan a enviarse.
- **QR pendiente de verificar:** pago por QR hecho sin internet, que el encargado confirmará.
