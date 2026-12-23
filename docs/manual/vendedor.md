# Manual del vendedor: punto de venta

Este manual es para quien atiende el mostrador de la tienda o del frial. Con él podrá entrar al sistema, abrir la caja, vender, cobrar, imprimir la nota y cerrar la caja al terminar el día.

Léalo en este orden la primera vez: «Su día en 5 pasos» y «Conozca la pantalla». Después úselo como consulta: cada tarea tiene su sección y sus pasos numerados. Los textos entre comillas son los que aparecen en la pantalla.

## Su día en 5 pasos

1. **Entrar.** Abra la aplicación, escriba su correo y su contraseña y elija su equipo (ver «Entrar y elegir el equipo»).
2. **Abrir la caja.** Cuente el efectivo del cajón y regístrelo (ver «Abrir la caja»). Sin caja abierta no se puede vender.
3. **Vender.** Busque o escanee los productos, revise el carrito y elija el cliente si hace falta (ver «Vender: buscar y agregar productos» y «Poner un cliente»).
4. **Cobrar.** Pulse "Cobrar", reciba el pago y entregue la nota (ver «Cobrar» e «Imprimir la nota»).
5. **Cerrar la caja.** Al terminar, cuente el efectivo y ciérrela (ver «Cerrar la caja»).

Durante el día también puede registrar un gasto, un ingreso o un retiro (ver «Movimientos de caja: ingreso, gasto y retiro»).

## Conozca la pantalla

Esta es la pantalla de venta con la caja abierta.

<!-- captura: pos-pantalla | /pos, usuario vendedor de la tienda, equipo C1, caja abierta, carrito con 2 productos con foto | marcas: 1=texto "Equipo ... caja abierta" y botón "Cambiar equipo", 2=botones de modo "Vender", "Consulta rápida", "Reservas", "Cuotas" y "Caja", 3=campo de búsqueda "Buscar producto", 4=lista "Resultados" con las fotos de los productos, 5=panel "Venta actual" con el carrito, 6=selector "Cliente:", 7=Total, 8=botón "Cobrar" | viewport: 1280x800 -->
![Pantalla de venta con sus zonas numeradas](img/pos-pantalla.png)

1. **Equipo y caja.** Dice en qué equipo está y si la caja está abierta. "Cambiar equipo" sirve para pasar a otro equipo.
2. **Botones de modo.** "Vender" es la pantalla normal. "Consulta rápida" muestra precio y stock sin vender. "Reservas" y "Cuotas" son para apartar productos y cobrar cuotas de crédito. "Caja" abre los movimientos y el cierre.
3. **Búsqueda.** Aquí se escribe o se escanea el código del producto.
4. **Resultados.** Cada producto muestra su foto, nombre, código, stock y precio, con el botón "Agregar".
5. **Venta actual.** El carrito: cada línea con su foto, cantidad, precio y lista.
6. **Cliente.** Por defecto, "General".
7. **Total.** Lo que debe pagar el cliente.
8. **Cobrar.** Abre la ventana de cobro. También se abre con la tecla F2.

::: bueno-saber
- Con la caja cerrada la zona de venta no aparece: solo se ve "Abrir caja". Ver «Abrir la caja».
- En el celular el botón "Cobrar" y el total quedan fijos al pie de la pantalla.
:::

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

1. Pulse el suyo, por ejemplo C1.

<!-- captura: pos-elegir-equipo | /pos, vendedor de un negocio con 2 equipos, sin equipo elegido | marcas: 1=botón del equipo propio (nombre y prefijo entre paréntesis) | viewport: 1280x800 -->
![Elegir el equipo](img/pos-elegir-equipo.png)

::: bueno-saber
- El equipo fija la ubicación, la numeración de las notas y la caja. Queda guardado en este navegador.
- Cada equipo tiene su propio prefijo en las notas (por ejemplo C1, L1 o F1).
- Para cambiar de equipo pulse "Cambiar equipo". No se puede sin internet ni mientras haya operaciones sin enviar.
:::

::: si-falla
- Si dice "Este negocio no tiene equipos registrados. Pide a quien administra los usuarios que registre uno en el panel.", avise al dueño: en la tienda y en el frial solo él registra equipos, en el panel.
- Si no recuerda su contraseña, pida al dueño que se la restablezca: en la tienda y en el frial solo él puede.
:::

### Instalar la aplicación en el equipo

Para qué sirve: abrir el punto de venta como una aplicación, con su propio icono.

1. Abra la dirección del punto de venta en Chrome o Edge.
2. Use la opción de instalar del navegador. En la computadora aparece en la barra de direcciones; en el celular está en el menú, como agregar a la pantalla principal.
3. Confirme. El icono queda en el escritorio o en la pantalla del celular.

::: bueno-saber
Se instala el punto de venta. El panel del encargado se instala aparte.
:::

### Cambiar su contraseña

Para qué sirve: poner una contraseña que solo usted conozca.

1. Pulse "Cambiar contraseña" (está junto a "Cerrar sesión", arriba).
2. Escriba la "Contraseña actual".
3. Escriba la "Contraseña nueva" y repítala en "Repite la contraseña nueva".
4. Pulse "Cambiar contraseña" en la ventana.

<!-- captura: pos-cambiar-clave | /pos, vendedor, ventana "Cambiar contraseña" abierta con los tres campos vacíos | marcas: 2=campo "Contraseña actual", 3=campo "Contraseña nueva", 3=campo "Repite la contraseña nueva", 4=botón "Cambiar contraseña" | viewport: 1280x800 -->
![Cambiar la contraseña](img/pos-cambiar-clave.png)

::: bueno-saber
- La contraseña inicial se la entregan en persona y no se vuelve a mostrar. No la comparta.
- Debe tener 8 caracteres o más, con letras y números.
- Cambiar la contraseña necesita internet.
:::

::: si-falla
Si ve "La contraseña actual no es correcta.", revise lo que escribió. Si ve "La contraseña nueva debe ser distinta de la actual.", elija otra.
:::

## Caja

### Abrir la caja

Para qué sirve: dejar registrado con cuánto efectivo empieza el día. Sin caja abierta no se puede cobrar.

1. Cuente el efectivo que hay en el cajón.
2. Escriba el monto en "Efectivo inicial (Bs)". Ejemplo: 100 o 100,50.
3. Pulse "Abrir caja".

Si la caja está cerrada, la pantalla solo muestra este formulario. La zona de venta, el botón "Cobrar", la tecla F2 y la tecla "/" no actúan hasta abrirla.

<!-- captura: pos-caja-cerrada | /pos, vendedor, equipo C1, caja cerrada (recién elegido el equipo) | marcas: 2=campo "Efectivo inicial (Bs)", 3=botón "Abrir caja" | viewport: 1280x800 -->
![Caja cerrada: solo se ve Abrir caja](img/pos-caja-cerrada.png)

::: bueno-saber
- Cada equipo tiene una sola caja abierta a la vez.
- La caja se puede abrir sin internet: queda guardada en el equipo y se envía al volver la conexión. La primera vez que se usa un equipo hay que abrir la caja con internet, para bajar el catálogo.
- Si ya hay un carrito armado, no se pierde al abrir la caja.
:::

::: si-falla
- Si dice "Este equipo ya tiene una caja abierta.", no abra otra: siga vendiendo.
- Si dice "Escribe un monto válido, por ejemplo 100 o 100,50.", escriba solo números, con coma o punto para los centavos.
:::

## Vender

### Vender: buscar y agregar productos

Para qué sirve: armar el carrito con lo que lleva el cliente.

1. **Escanee** el código de barras con el lector, o **escriba** el código, el nombre o la marca en el campo de búsqueda (dice "Código, nombre o marca (Enter agrega)") y pulse Enter.
2. Si no pulsa Enter, elija el producto en la lista de resultados con el botón "Agregar".
3. Repita con cada producto.

La tecla "/" lleva el cursor a la búsqueda desde cualquier parte de la pantalla. La búsqueda no distingue tildes ni mayúsculas.

Si lo que busca tiene varias medidas (por ejemplo, al escribir "tv"), arriba de los resultados salen botones con la cantidad de cada una, como `32" (12)`. Tóquelo para ver solo esos; tóquelo otra vez para quitar el filtro. Sirve también sin internet. La medida sale del nombre del producto: si uno no aparece, avise al encargado para que la escriba ahí.

<!-- captura: pos-buscador-fotos | /pos, vendedor de la tienda, caja abierta, texto "ca" escrito en la búsqueda con 3 resultados, al menos 2 con foto | marcas: 1=campo "Buscar producto", 2=botón "Agregar" | viewport: 1280x800 -->
![Buscador con fotos de los productos](img/pos-buscador-fotos.png)

::: bueno-saber
- Toque la foto de un producto para verla en grande, aquí o en el carrito. Pulse "Cerrar" para volver.
- Si el producto no tiene foto, o no hay internet, en su lugar se ve el dibujo de un paquete. Se puede vender igual.
- Si el código coincide con más de un producto, no se agrega ninguno y dice "Ese código coincide con N productos: elige uno." Elija el correcto de la lista.
- Si un producto muestra "Stock aquí: 0" en rojo, el sistema deja venderlo igual. Avise al encargado para que revise el conteo; el stock queda en negativo.
- Los servicios de lavandería se ven en la consulta, pero no se pueden vender en la tienda ni en el frial.
- Si el producto no tiene precio en la lista elegida, aparece un aviso como "Sin precio de contado" y no se puede agregar. Avise al encargado: él carga el precio en el panel.
- Si el negocio aún no tiene productos con precio, la pantalla dice "Este negocio todavía no tiene productos con precio. Pide al encargado que los cargue en el panel."
:::

### Revisar el carrito: cantidad, precio y lista

Para qué sirve: corregir lo que lleva el cliente antes de cobrar.

1. En "Venta actual", busque la línea del producto.
2. Cambie la "Cantidad" si lleva más de uno.
3. Si el cliente pide otro precio, cambie "Precio". Solo puede bajarlo hasta el precio mínimo del producto.
4. Si corresponde otra lista, cámbiela en "Lista": "Contado" (la normal), "Mayorista" o "Mínimo". Solo aparecen las listas en que el producto tiene precio.
5. Para quitar una línea, pulse el botón de basura de esa línea.

<!-- captura: pos-carrito | /pos, vendedor de la tienda, caja abierta, carrito con 2 productos con foto (uno con cantidad 2) | marcas: 1=línea del producto (foto y nombre), 2=campo "Cantidad", 3=campo "Precio", 4=selector "Lista", 5=botón de quitar (basura) | viewport: 1280x800 -->
![Carrito con fotos, cantidad, precio y lista](img/pos-carrito.png)

::: bueno-saber
- Un producto sin precio mínimo cargado no se puede rebajar.
- El precio mínimo se negocia sin permiso. Por debajo del mínimo hace falta permiso de descuento, y el vendedor no lo tiene. Ver «Descuentos».
- La lista "Crédito" no se elige por línea: la usa solo la venta a crédito, que hace el encargado.
- Los productos con número de serie se venden de a una unidad por línea y hay que elegir la serie. Esto necesita internet. Por ahora la mayoría de los productos no llevan serie; está por confirmar con el dueño.
- Todo se cobra en bolivianos (Bs). Por ahora el dólar solo sirve para fijar los precios; está por confirmar con el dueño.
:::

### Descuentos

Para qué sirve: saber qué puede hacer cuando un cliente pide rebaja.

El vendedor no tiene permiso de descuento. Por eso:

- Puede bajar el precio de una línea solo hasta el precio mínimo del producto.
- No ve el campo "Descuento general (toda la venta)" ni la columna "Desc. producto".
- Si intenta bajar de ese mínimo, aparece "Bajo el mínimo (…). Pide a un encargado." y no puede cobrar.
- En el carrito dice "Sin permiso de descuento: para bajar precios o descontar, pide a un encargado que venda desde su sesión."

Cuando el cliente pide una rebaja mayor, llame al encargado. Él vende desde su propia sesión: en el punto de venta no existe una clave de autorización que el encargado pueda escribir en su equipo.

**Cómo da el descuento el encargado** (para que usted pueda explicarlo al cliente):

- Por producto, en bolivianos, en "Desc. producto".
- General, para toda la venta, en "Descuento general (toda la venta)", con los botones "Bs" o "%". El sistema reparte el descuento entre los productos según su importe y muestra en cada línea "Desc. general".
- Cada negocio tiene un tope de descuento. Si se supera aparece "El descuento supera el tope de N %."

<!-- captura: pos-descuento-general | /pos, usuario encargado de la tienda (no vendedor), caja abierta, carrito con 2 productos, modo "%" elegido y 5 escrito en el descuento general | marcas: 1=título "Descuento general (toda la venta)", 2=botones "Bs" y "%", 3=campo del descuento, 4=texto "Desc. general" en una línea, 5=Total | viewport: 1280x800 -->
![Descuento general en % repartido por línea (pantalla del encargado)](img/pos-descuento-general.png)

1. Título del descuento general.
2. Botones "Bs" y "%": en qué unidad se escribe el descuento.
3. Campo donde se escribe el descuento.
4. "Desc. general": lo que le toca a esa línea.
5. Total ya con el descuento.

::: bueno-saber
- Por ahora el tope arranca en 0 %: nadie descuenta hasta que el dueño fije el tope. Mientras tanto, a quien tiene permiso le aparece "Los descuentos están desactivados (tope 0 %). Un encargado puede configurarlo."
- Sin conexión, el servidor no revisa los precios: una venta bajo el mínimo se acepta y queda marcada para que el encargado la revise. No venda por debajo del mínimo.
:::

### Poner un cliente

Para qué sirve: asociar la venta a un cliente. En tienda y frial es opcional.

1. En "Cliente:" pulse "Elegir". Por defecto la venta es para "General".
2. Escriba en "Nombre o documento" y elija al cliente de la lista.
3. Si no existe, pulse "Nuevo cliente".
4. Llene "Nombre", "CI o NIT" y "Teléfono".
5. Pulse "Guardar cliente".
6. Para cambiarlo, pulse "Cambiar". Para volver a general, pulse la X junto al nombre, o "Cambiar" y luego "Cliente general".

<!-- captura: pos-cliente-nuevo | /pos, vendedor de la tienda, caja abierta, carrito con 1 producto, formulario de cliente nuevo abierto con "Nombre" escrito (cliente de práctica, nombre genérico) | marcas: 4=campo "Nombre", 4=campo "CI o NIT", 4=campo "Teléfono", 5=botón "Guardar cliente" | viewport: 1280x800 -->
![Crear un cliente nuevo](img/pos-cliente-nuevo.png)

::: bueno-saber
- El CI o NIT no se repite dentro del negocio. Si dice "Ya existe un cliente con ese documento. Búscalo y selecciónalo.", búsquelo con "Elegir".
- La búsqueda no distingue tildes: "Jose" encuentra "José".
- Buscar o crear clientes necesita internet. Sin internet, la venta sigue como "General".
:::

### Cobrar

Para qué sirve: recibir el pago y registrar la venta.

1. Pulse "Cobrar" o la tecla F2. Se abre "Cobrar venta" con el total.
2. Según cómo pague el cliente:
   - **Efectivo:** escriba lo recibido en "Efectivo recibido (Bs)". El sistema muestra el "Vuelto".
   - **QR:** pulse "Todo QR". Mire en su celular que el pago llegó a la cuenta del negocio y recién entonces marque "Confirmo que recibí Bs … por QR en mi cuenta."
   - **Mixto (efectivo y QR):** escriba el monto del QR en "Pago por QR (Bs)". El efectivo se ajusta solo. Confirme el QR como en el caso anterior.
3. Pulse "Confirmar cobro".
4. Para corregir algo antes de cobrar, pulse "Volver".

<!-- captura: pos-cobro | /pos, vendedor de la tienda, caja abierta, carrito con 2 productos, ventana "Cobrar venta" abierta con efectivo recibido mayor al total | marcas: 1=Total de la ventana, 2=campo "Efectivo recibido (Bs)", 2="Vuelto", 2=campo "Pago por QR (Bs)" y botón "Todo QR", 3=botón "Confirmar cobro", 4=botón "Volver" | viewport: 1280x800 -->
![Ventana de cobro en efectivo](img/pos-cobro.png)

<!-- captura: pos-cobro-mixto | /pos, vendedor de la tienda, caja abierta, carrito con 2 productos, ventana "Cobrar venta" con 20 en "Pago por QR (Bs)" y casilla de confirmación del QR marcada | marcas: 1=Total de la ventana, 2=campo "Pago por QR (Bs)", 2=casilla "Confirmo que recibí Bs … por QR en mi cuenta.", 2=campo "Efectivo recibido (Bs)", 3=botón "Confirmar cobro", 4=botón "Volver" | viewport: 1280x800 -->
![Cobro mixto: QR más efectivo](img/pos-cobro-mixto.png)

::: bueno-saber
- El vuelto es solo para darle al cliente: no se guarda.
- Sin la marca del QR, la venta no se registra.
- Una venta normal se guarda en el equipo y se envía sola, aunque no haya internet.
:::

::: cuidado
- Marque la confirmación del QR solo después de ver el pago en su celular.
- Una venta no se anula ni se devuelve desde el punto de venta. Si el cliente reclama, el encargado lo hace desde el panel. Revise bien antes de cobrar.
:::

::: si-falla
Si al completar una reserva o cobrar una cuota el cobro se queda en "Enviando…" o aparece "Cobro sin confirmar", **no cobre otra vez al cliente.** Pulse "Reintentar cobro" o "Descartar y verificar" para saber si quedó registrado. Ver «Cobro sin confirmar».
:::

### Imprimir la nota

Para qué sirve: entregar al cliente el comprobante de la venta.

1. Al terminar el cobro aparece la nota con su número, por ejemplo C1-000123.
2. Elija el tamaño del papel: "Ticket 80 mm" o "A4".
3. Pulse "Imprimir". También puede guardarla como PDF desde la ventana de impresión.
4. Pulse "Nueva venta" para seguir.

<!-- captura: pos-nota | /pos, vendedor de la tienda, nota de una venta de 2 productos recién cobrada en efectivo | marcas: 1=mensaje "Venta ... registrada", 1=la nota con su número, 2=botones "Ticket 80 mm" y "A4", 3=botón "Imprimir", 4=botón "Nueva venta" | viewport: 1280x800 -->
![Nota de venta lista para imprimir](img/pos-nota.png)

::: bueno-saber
- La nota lleva el nombre del negocio, número, vendedor, cliente, productos, garantía, descuentos y pagos. El NIT, la dirección y el teléfono salen solo si el dueño los cargó en "Datos del negocio".
- No es una factura: el sistema no está conectado a Impuestos Nacionales.
- El cajón de dinero no se abre solo al imprimir. Qué impresora usará cada negocio está por confirmar con el dueño; mientras tanto se puede guardar la nota como PDF.
- Una nota guardada en el equipo que no se imprimió no se puede reimprimir después. Imprímala al cobrar.
- Al llegar al número 999999 el equipo avisa "Numeración del equipo agotada, avisa al encargado."
:::

### Consulta rápida: ver precio y stock

Para qué sirve: responder a un cliente sin armar una venta.

1. Pulse "Consulta rápida".
2. Escriba o escanee en "Consultar precio y stock…".
3. Lea los precios de cada lista y el stock por ubicación.
4. Pulse "Vender" para volver.

<!-- captura: pos-consulta-rapida | /pos, vendedor de la tienda, modo "Consulta rápida", búsqueda "ca" con 2 resultados | marcas: 1=botón "Consulta rápida", 2=campo "Consultar precio y stock…", 3=precios por lista, 3=stock por ubicación y "Total", 4=botón "Vender" | viewport: 1280x800 -->
![Consulta rápida de precio y stock](img/pos-consulta-rapida.png)

::: bueno-saber
La consulta rápida funciona también con la caja cerrada.
:::

### Venta por peso en el frial

Para qué sirve: vender cortes que se pesan en la balanza.

1. Busque el producto como siempre y pulse "Agregar".
2. En la línea del carrito, escriba en "Kg" lo que marca la balanza. Use hasta 3 decimales, por ejemplo 1,250.
3. Cobre como una venta normal.

<!-- captura: frial-venta-kg | /pos, vendedor del frial, caja abierta, carrito con un producto por kg con 1,250 en "Kg" | marcas: 2=campo "Kg", 3=botón "Cobrar" | viewport: 1280x800 -->
![Venta por peso en el frial](img/frial-venta-kg.png)

En el frial hay tres tipos de producto:

- **Por peso variable.** La cantidad se llama "Kg" y se escribe a mano.
- **Por unidad.** "Cantidad" entera.
- **Paquete de peso fijo.** Se cobra por paquete; la cantidad es entera.

::: bueno-saber
- El sistema no se conecta a la balanza: el peso se escribe a mano.
- El total se redondea a 2 decimales.
- El cajero no elige el lote ni el vencimiento al vender; eso lo controla el encargado.
:::

::: si-falla
Si dice "Cantidad inválida (hasta 3 decimales)", escriba menos decimales. Si dice "Cantidad entera", el producto es por unidad: escriba un número entero.
:::

## Caja durante el día

### Movimientos de caja: ingreso, gasto y retiro

Para qué sirve: registrar el dinero que entra o sale del cajón sin ser una venta.

1. Pulse "Caja".
2. En "Movimientos de caja", elija en "Tipo": "Ingreso", "Gasto" o "Retiro".
3. Escriba el "Monto (Bs)", mayor a 0, y el "Motivo" (hasta 200 caracteres). Ambos son obligatorios.
4. Pulse "Registrar movimiento".
5. Pulse "Volver a vender" para seguir.

<!-- captura: pos-movimiento-caja | /pos, vendedor de la tienda, caja abierta, modo "Caja", tipo "Gasto" con monto 25 y motivo "Bolsas" escritos | marcas: 1=botón de modo "Caja", 2=selector "Tipo", 3=campo "Monto (Bs)", 3=campo "Motivo", 4=botón "Registrar movimiento", 5=botón "Volver a vender" | viewport: 1280x800 -->
![Registrar un movimiento de caja](img/pos-movimiento-caja.png)

::: bueno-saber
- Los movimientos se pueden registrar sin internet; se envían al volver la conexión.
- Los pagos a proveedores no se hacen por la caja del punto de venta. Si se paga con plata del cajón, el encargado registra además un gasto de caja.
:::

::: si-falla
Si dice "No hay efectivo suficiente en la caja para esa operación.", el gasto o retiro es mayor que el efectivo del cajón. Registre un monto menor o avise al encargado.
:::

### Cerrar la caja

Para qué sirve: terminar el día contando el efectivo y comparándolo con lo que el sistema espera (arqueo).

1. Pulse "Caja".
2. Cuente todo el efectivo del cajón, incluido el monto con el que abrió la caja. Si pagó algo con plata del cajón, regístrelo antes como gasto en "Caja". El sistema no le muestra cuánto debería haber: así el conteo es ciego.
3. Escriba el monto en "Efectivo contado (Bs)".
4. Pulse "Cerrar caja".
5. Confirme en "¿Cerrar la caja de …?". Para volver, pulse "Seguir en caja".
6. Lea el resultado y pulse "Listo".

<!-- captura: pos-cerrar-caja | /pos, vendedor de la tienda, caja abierta con 1 venta en efectivo, modo "Caja", "Efectivo contado (Bs)" escrito, sin la ventana de confirmación | marcas: 1=botón de modo "Caja", 3=campo "Efectivo contado (Bs)", 4=botón "Cerrar caja" | viewport: 1280x800 -->
![Cerrar la caja](img/pos-cerrar-caja.png)

<!-- captura: pos-cierre-resultado | /pos, vendedor de la tienda, caja recién cerrada con una diferencia | marcas: 1="Efectivo inicial", 2="Ventas y movimientos en efectivo", 3="Efectivo esperado", 4="Efectivo contado", 5=línea de la diferencia ("Sin diferencia", "Sobrante" o "Faltante"), 6="Cobrado por QR (neto)", 7=botón "Listo" | viewport: 1280x800 -->
![Resultado del cierre](img/pos-cierre-resultado.png)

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
- Después del cierre no se pueden registrar más ventas ni movimientos en esa sesión.
- Una venta o un movimiento rechazado no impide cerrar: la pantalla avisa "Hay N operaciones rechazadas sin resolver…" y avise al encargado. El efectivo de una venta rechazada no cuenta en el esperado y aparece como diferencia.
- Si dejó la caja abierta varios días, el encargado la ve abierta en el panel; ciérrela con normalidad.
:::

::: cuidado
El cierre no se puede deshacer ni cambiar. Si lo repite con el mismo monto da el mismo resultado; con otro monto, da error. Cuente bien antes de confirmar.
:::

::: si-falla
Si dice "Hay operaciones sin enviar, una apertura de caja rechazada o cobros sin confirmar en este equipo. Resuélvelos antes de cerrar la caja.", vuelva a tener internet, espere a que se envíen las ventas y resuelva los cobros sin confirmar (ver «Cobro sin confirmar»). Si hay una apertura rechazada, avise al encargado.
:::

## Reservas y cuotas

### Reservas con anticipo

Para qué sirve: apartar un producto para un cliente que deja un anticipo. Solo existe en la tienda y el frial.

**Crear una reserva**

1. Pulse "Reservas". Aparece el formulario "Nueva reserva".
2. Elija el cliente (es obligatorio) y el "Producto". Escriba la "Cantidad" y el "Precio acordado (Bs)".
3. Escriba el "Anticipo (Bs)" y elija en "Anticipo recibido por": "Efectivo" o "QR". Con QR, marque "Confirmo que recibí el anticipo por QR en mi cuenta."
4. Pulse "Reservar y cobrar anticipo". Aparece "Reserva creada: stock apartado y anticipo en caja."

<!-- captura: pos-reserva | /pos, vendedor de la tienda, caja abierta, modo "Reservas" con el formulario "Nueva reserva" con cliente y producto elegidos, cantidad 1, precio acordado y anticipo escritos | marcas: 1=botón de modo "Reservas", 2=selector de cliente, 2=campo "Producto", 2=campo "Cantidad", 2=campo "Precio acordado (Bs)", 3=campo "Anticipo (Bs)", 3=selector "Anticipo recibido por", 4=botón "Reservar y cobrar anticipo" | viewport: 1280x800 -->
![Nueva reserva con anticipo](img/pos-reserva.png)

**Completar una reserva** (cuando el cliente vuelve a retirar)

1. Deje el carrito vacío. Si no, dice "Termina o vacía la venta en curso".
2. En "Reservas", pulse "Completar venta" en la reserva. El producto pasa a la venta.
3. Cobre. El total ya descuenta el anticipo: "Total … menos el anticipo de la reserva …".
4. Si quiere soltar la reserva sin vender, pulse "Descartar reserva".

**Cancelar una reserva.** No la hace el vendedor: el botón "Cancelar" no aparece. Llame al encargado. Él confirma "Cancelar reserva"; se libera el stock y, por ahora, se devuelve el anticipo por la caja, por el mismo medio y monto. Esa regla del anticipo está por confirmar con el dueño.

::: bueno-saber
- Las reservas necesitan internet y caja abierta; nunca se guardan para enviar después.
- Una reserva lleva un solo producto. Si el cliente reserva varios, haga reservas separadas.
- Un producto con número de serie no se puede reservar.
- Hace falta stock suficiente en el equipo. La reserva aparta el stock y baja el disponible.
- El precio acordado sigue las reglas de una venta: no puede ser menor al precio mínimo.
- El anticipo entra a la caja y se suma al conteo. El QR del anticipo se confirma en el mostrador y después no se puede marcar como rechazado: mire su celular antes.
- Una reserva hecha en otro equipo dice "Reservada en …" y se completa en ese equipo.
:::

::: cuidado
Una venta que completó una reserva no se anula ni se devuelve desde el sistema. Revise bien antes de cobrar.
:::

### Cobrar cuotas de un crédito

Para qué sirve: recibir el pago de una cuota de un cliente que compró a crédito.

El vendedor no crea ventas a crédito: las hace el encargado o el dueño desde su sesión. Si un cliente pide comprar a crédito, llame al encargado. Usted sí cobra las cuotas.

1. Pulse "Cuotas".
2. En "Cliente con crédito", busque al cliente. Aparecen sus créditos con saldo, la próxima cuota y, si hay, las cuotas vencidas.
3. Pulse "Cobrar cuota" en el crédito que corresponda. Se abre un solo diálogo, "Cobrar cuota".
4. En "Monto a cobrar (Bs)" escriba cuánto paga el cliente. Viene con el valor de la próxima cuota (o con el saldo, si queda menos que una cuota). Puede ser menos, y el pago parcial se aplica a la cuota más vieja.
5. En el mismo diálogo, ponga el QR en "Pago por QR (Bs)" o el efectivo en "Efectivo recibido (Bs)", igual que en una venta.
6. Pulse "Confirmar cobro".

<!-- captura: pos-cobro-cuota | /pos, vendedor de la tienda, caja abierta, modo "Cuotas" con un cliente de práctica con un crédito con saldo, diálogo "Cobrar cuota" abierto con monto, QR y efectivo | marcas: 4=campo "Monto a cobrar (Bs)", 5=campo "Pago por QR (Bs)", 5=campo "Efectivo recibido (Bs)", 6=botón "Confirmar cobro" | viewport: 1280x800 -->
![Cobro de una cuota en un solo diálogo](img/pos-cobro-cuota.png)

::: bueno-saber
- Cobrar cuotas necesita internet y caja abierta: "Cobrar cuotas necesita conexión: no se puede cobrar ni consultar saldos sin red." Sin caja abierta, el botón "Cobrar cuota" no se puede usar.
- No se cobra más que el saldo.
- No hay recibo impreso de la cuota: el comprobante es el saldo que se ve en pantalla.
- El QR de una cuota se confirma en el mostrador y después no se puede marcar como rechazado.
- Una venta con crédito no se anula ni se devuelve desde el sistema.
:::

::: si-falla
- Si dice "El pago supera el saldo del crédito.", cobre un monto menor o igual al saldo.
- Si el cobro queda sin confirmar, no dé el recibo por válido: use "Reintentar o verificar".
:::

## Cuando algo no sale como siempre

### Sin conexión

Si se corta internet, **se sigue vendiendo**. Arriba aparece la barra "Sin conexión. Catálogo de hace …. Lo registrado se enviará al volver la red. Cerrar sesión necesita conexión."

<!-- captura: pos-sin-conexion | /pos, vendedor de la tienda, caja abierta, sin conexión simulada, 1 venta cobrada y guardada en el equipo | marcas: 1=barra "Sin conexión…", 2=aviso de operaciones "sin enviar", 3=botón "Cobrar" | viewport: 1280x800 -->
![Barra de sin conexión](img/pos-sin-conexion.png)

1. Barra "Sin conexión…": el equipo no tiene internet.
2. Aviso de operaciones "sin enviar": las ventas guardadas en el equipo que esperan la red.
3. "Cobrar": sigue disponible.

Al cobrar, la nota dice "guardada en este equipo. Se enviará al volver la conexión." Arriba se ve cuántas ventas están sin enviar. Se envían solas al volver la red: no hay que hacer nada.

**Sin internet se puede:**

- Vender en efectivo y por QR.
- Abrir la caja.
- Registrar ingresos, gastos y retiros.

**Sin internet NO se puede:**

- Cerrar la caja.
- Cerrar sesión, cambiar de equipo o cambiar de negocio.
- Buscar o crear clientes.
- Vender productos con número de serie.
- Crear, completar o cancelar reservas.
- Cobrar cuotas ni consultar saldos de crédito.

::: bueno-saber
- **QR sin internet:** no se puede comprobar el pago. La venta queda como "QR pendiente de verificar" y el encargado la confirma después. Mire igual su celular antes de entregar el producto.
- **El número de la nota** puede cambiar al enviarse, si choca con otro. Vale la nota que ya imprimió.
- Si pasan más de 72 horas sin conectar el equipo, deja de vender hasta conectarse e iniciar sesión. Las ventas pendientes no se pierden.
- Si aparece "Tu sesión caducó. La venta en pantalla no se pierde: inicia sesión…", inicie sesión de nuevo. Lo pendiente se conserva.
- En el cambio de turno, si entra otra cuenta del mismo negocio, lo pendiente del turno anterior se envía igual y queda marcado como "Enviada desde otra cuenta". Si ve un aviso de operaciones de otro negocio sin enviar, entre con la cuenta y el negocio que las hicieron.
- Se recomienda que el negocio tenga un respaldo de internet por 4G.
- Durante las primeras semanas se usan el sistema y el cuaderno a la vez. Hasta que el dueño avise que terminó esa etapa, el cuaderno es el registro oficial: anote también allí cada venta.
:::

::: cuidado
No borre los datos del navegador ni limpie el equipo mientras haya ventas sin enviar: se perderían. Antes, cierre la caja y espere a que no quede ninguna operación sin enviar.
:::

### Cobro sin confirmar

Algunos cobros van directo al servidor y no se guardan para después: el de la venta que completa una reserva y el de una cuota. Si recarga la página o se corta la red a mitad de uno de ellos, queda un aviso fijo. **No cobre otra vez al cliente** hasta resolverlo.

**Si era la venta de una reserva**, arriba dice "Cobro sin confirmar: C1-000005, Bs … No entregues el producto hasta verificar."

1. Pulse "Verificar cobro". El sistema consulta si la venta quedó registrada, sin cobrar de nuevo.
2. Si quedó registrada, se da por cobrada. Si no, el aviso se limpia y puede cobrar de nuevo.

**Si era una cuota**, el aviso está en "Cuotas": "Cobro sin confirmar de Bs … a …: no des el recibo por válido hasta saber qué pasó."

1. Pulse "Cuotas" y, en ese aviso, "Reintentar o verificar". Hace falta la caja abierta.
2. En la ventana, pulse "Descartar y verificar" para consultar si quedó registrado, o "Reintentar cobro" para enviarlo de nuevo con el mismo monto. Reintentar no lo cobra dos veces.

::: bueno-saber
Mientras haya un cobro sin confirmar no se puede cerrar la caja ni actualizar la aplicación.
:::

### Operaciones rechazadas

Si el servidor rechaza una operación guardada en el equipo, aparece "N operaciones rechazadas al enviar" (o "1 operación rechazada al enviar"), con el motivo y el botón "Reintentar".

1. Lea el motivo.
2. Pulse "Reintentar" si el problema ya se arregló (por ejemplo, se abrió la caja o volvió la red).
3. Si sigue rechazada, **no la descarte.** Avise al encargado.

::: cuidado
Para descartar una operación rechazada, avise al encargado. El cliente ya pagó y descartar no se deshace: el stock y la caja no reflejarían la venta. Solo el encargado o el dueño pueden descartar. Pasados 30 días del cierre de esa caja, una venta rechazada ya no se puede reintentar, solo descartar.
:::

### Actualizar el punto de venta

Cuando hay una versión nueva, el sistema se actualiza solo al abrirlo si nadie tocó la pantalla y no hay nada pendiente (operaciones sin enviar, cobros sin confirmar ni carrito). Si no, aparece "Actualización disponible".

1. Termine la venta en curso.
2. Pulse "Actualizar ahora". La página se recarga.
3. Si hay un carrito armado, el sistema pide confirmar con "Descartar y actualizar": el carrito se vacía.

::: bueno-saber
- Si hay operaciones sin enviar o rechazadas, no se puede actualizar hasta resolverlas.
- La primera vez después de esta entrega, cada equipo necesita pulsar "Actualizar ahora" una vez; desde la siguiente se actualiza solo.
- Con dos pestañas abiertas, una puede quedar con la versión vieja: recárguela cuando aparezca "La aplicación se actualizó en otra pestaña."
:::

## Qué puede y qué no puede hacer el vendedor

| Puede | No puede (lo hace el encargado o el dueño) |
|---|---|
| Vender y cobrar en efectivo, QR o mixto | Anular una venta |
| Abrir y cerrar su caja y registrar ingresos, gastos y retiros | Devolver una venta, ni siquiera el mismo día |
| Crear y completar reservas con anticipo | Cancelar una reserva |
| Cobrar cuotas de un crédito por caja | Bajar el precio por debajo del mínimo o dar descuento |
| Consultar precio y stock | Crear una venta a crédito |
| Cambiar su propia contraseña | Descartar una operación rechazada |
| | Ver costos ni ganancias |
| | Crear usuarios ni equipos, restablecer contraseñas ni cambiar el tope de descuento (solo el dueño) |
| | Cambiar productos, precios o inventario |

Si necesita algo de la columna derecha, pídalo al encargado, salvo lo marcado como solo del dueño. El encargado lo hace desde su propia sesión.

## Preguntas frecuentes

**¿Puedo vender si no tengo internet?**
Sí. La venta se guarda en el equipo y se envía sola al volver la red. Ver «Sin conexión».

**¿Por qué no veo los productos ni el botón "Cobrar"?**
La caja está cerrada. Solo se ve "Abrir caja". Ábrala con el efectivo inicial.

**¿Qué hago si el cliente quiere una rebaja?**
Hasta el precio mínimo puede bajar usted el precio. Más allá, llame al encargado: él vende desde su sesión.

**¿Qué hago si el cliente quiere devolver o anular una compra?**
Llame al encargado. Usted no anula ni devuelve, ni siquiera el mismo día.

**Vendí algo con stock 0. ¿Está mal?**
No: el sistema lo permite y el stock queda en negativo. Avise al encargado para que revise el conteo.

**Dejé la caja abierta de ayer. ¿Qué hago?**
Lo mejor es cerrarla (cuente el efectivo) y abrir una nueva para hoy: así lo de hoy queda en la caja de hoy. Si sigue con la de ayer, lo que venda se cuenta en el día en que esa caja se abrió. Avise al encargado.

**¿Por qué no puedo cerrar la caja?**
Hay operaciones sin enviar o cobros sin confirmar. Espere a tener internet y resuelva los cobros sin confirmar (ver «Cobro sin confirmar»).

**El QR no me llegó pero ya lo confirmé.**
Avise al encargado de inmediato. Una vez confirmado en el mostrador, el QR no se puede marcar como rechazado desde el punto de venta.

**¿Se puede reimprimir una nota que no imprimí?**
Una nota guardada en el equipo y no impresa no se puede reimprimir: imprímala al cobrar.

**Me pide actualizar. ¿Es obligatorio?**
Es recomendable, pero hágalo cuando no esté vendiendo: la página se recarga.

## Si aparece este mensaje

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| "No tienes permiso para esta operación. Pídele a un encargado que la haga." | Su rol no tiene ese permiso. | Llame al encargado. |
| "Hay datos inválidos. Revisa el carrito, las cantidades y las series." | Algo del carrito está mal. | Revise las cantidades (enteras, o hasta 3 decimales en kg) y elija la serie si el producto la pide. |
| "Esta operación ya se registró con otros datos. Reinicia la venta." | Ese intento ya existe con otros datos. | Antes confirme con el encargado que la anterior no quedó registrada; luego pulse "Nueva venta". |
| "La caja de este equipo está cerrada. Ábrela para vender." | No hay caja abierta. | Abra la caja con "Efectivo inicial (Bs)". |
| "Este equipo ya tiene una caja abierta." | Quiso abrir una segunda caja. | No abra otra: siga vendiendo. |
| "No hay efectivo suficiente en la caja para esa operación." | El gasto, retiro o devolución es mayor al efectivo del cajón. | Registre un monto menor o avise al encargado. |
| "Un producto del carrito ya no tiene precio en esa lista (contado o crédito)." | El producto perdió su precio. | Quite el producto o cambie de lista, y avise al encargado. |
| "Sin permiso de descuento: para bajar precios o descontar, pide a un encargado que venda desde su sesión." | El vendedor no puede descontar. | Llame al encargado. |
| "Bajo el mínimo (…). Pide a un encargado." | El precio está por debajo del mínimo. | Suba el precio al mínimo o llame al encargado. |
| "El descuento supera el tope de N %." / "El descuento supera el tope permitido." | El descuento pasa el tope del negocio. | Baje el descuento y avise al encargado. |
| "El número de nota ya existe." | Choque de numeración. | Reintente. Si se repite, avise al encargado. |
| "Ya existe un cliente con ese documento. Búscalo y selecciónalo." | El CI o NIT ya está registrado. | Use "Elegir" y búsquelo. |
| "Ese código coincide con N productos: elige uno." | El código está en varios productos. | Elija el producto de la lista. |
| "Sin precio de contado" | El producto no tiene precio en la lista. | Avise al encargado. |
| "Este negocio todavía no tiene productos con precio. Pide al encargado que los cargue en el panel." | No hay precios cargados. | Avise al encargado. |
| "No hay stock suficiente para reservar esa cantidad en este equipo." | No alcanza el stock para reservar. | Reserve una cantidad menor. |
| "La reserva ya no está activa: se completó o se canceló." | Esa reserva ya no sirve. | Actualice la lista de "Reservas". |
| "Para cancelar la reserva, pide a un encargado." | El vendedor no cancela reservas. | Llame al encargado. |
| "Esa venta completó una reserva: no se puede anular ni devolver desde el sistema." | No se puede revertir. | Avise al encargado. |
| "Esa venta tiene un crédito: no se puede anular ni devolver desde el sistema." | No se puede revertir. | Avise al encargado. |
| "El pago supera el saldo del crédito." | Quiso cobrar más que el saldo. | Cobre un monto menor o igual al saldo. |
| "La reserva ya quedó registrada con los datos del primer intento; revísala en la lista. Si hace falta otra, envía de nuevo." | El primer intento sí se registró. | No reserve otra vez: mire la lista de "Reservas". |
| "Ya se registró un cobro con este intento por otro monto; revisa el saldo." | El primer cobro de la cuota sí se registró. | No cobre otra vez: revise el saldo. |
| "No se pudo guardar la venta en este equipo, así que no se cobró. Revisa el espacio y los permisos del navegador, o recarga la página." | El equipo no pudo guardar la venta. | La venta no se registró. Avise al encargado antes de recargar: puede faltar espacio en el equipo. |
| "Esta operación necesita conexión. Revisa la red y vuelve a intentar." | Esa tarea no funciona sin internet. | Espere a que vuelva la red. |
| "Sin conexión con el servidor. Revisa la red y vuelve a intentar." / "No pudimos conectar. Intenta de nuevo." | No hay comunicación. | Revise el wifi o los datos y reintente. |
| "No se pudo completar la operación. Intenta de nuevo." | Falló sin causa conocida. | Reintente. Si se repite, avise al encargado y no cobre de nuevo sin verificar. |
| "Hay operaciones sin enviar, una apertura de caja rechazada o cobros sin confirmar en este equipo. Resuélvelos antes de cerrar la caja." | Hay algo pendiente. | Espere el envío y resuelva los cobros sin confirmar: "Verificar cobro" arriba, o "Reintentar o verificar" en "Cuotas". Si hay apertura rechazada, avise al encargado. |
| "Hay N operaciones rechazadas sin resolver…" | Hay ventas rechazadas. | No impide cerrar. Avise al encargado. |
| "Cobro sin confirmar: C1-000005, Bs … No entregues el producto hasta verificar." | No se sabe si el cobro quedó registrado. | No cobre de nuevo. Pulse "Verificar cobro". |
| "Cobro sin confirmar de Bs … a …: no des el recibo por válido hasta saber qué pasó." | No se sabe si la cuota quedó cobrada. | No cobre de nuevo. Pulse "Reintentar o verificar". |
| "Para descartar una operación rechazada avisa al encargado." | Solo el encargado descarta. | Avise al encargado. |
| "Cantidad inválida (hasta 3 decimales)" | Demasiados decimales en kg. | Escriba hasta 3 decimales. |
| "Cantidad entera" | El producto es por unidad. | Escriba un número entero. |
| "Numeración del equipo agotada, avisa al encargado." | Se acabaron los números de nota del equipo. | Avise al encargado. |
| "Hace más de 72 horas que este equipo no se conecta…" | El equipo estuvo mucho sin internet. | Conéctelo e inicie sesión. Las ventas pendientes no se pierden. |
| "Tu sesión caducó…" | Debe volver a entrar. | Inicie sesión de nuevo: la venta en pantalla se conserva. |

## Palabras que usa el sistema

- **Equipo:** la caja o puesto de venta, con su prefijo (C1, L1, F1), su ubicación y su numeración de notas.
- **Caja:** el dinero del cajón de un equipo, desde que se abre hasta que se cierra.
- **Arqueo:** contar el efectivo y compararlo con lo que el sistema espera. Es ciego: el sistema no muestra el esperado hasta cerrar.
- **Sobrante / Faltante:** diferencia a favor o en contra al cerrar la caja.
- **Lista de precios:** el precio según el tipo de venta: "Contado", "Mayorista", "Mínimo" o "Crédito".
- **Precio mínimo:** el precio más bajo al que se puede vender sin permiso de descuento.
- **Tope de descuento:** el porcentaje máximo de descuento que fija el negocio.
- **Cola o "sin enviar":** ventas guardadas en el equipo que esperan a enviarse al servidor.
- **QR pendiente de verificar:** pago por QR hecho sin internet, que el encargado confirmará.
- **Reserva:** producto apartado para un cliente que deja un anticipo.
- **Anticipo:** dinero que deja el cliente al reservar; se descuenta del total al completar.
- **Crédito y cuota:** compra pagada en pagos mensuales; cada pago es una cuota.
- **Nota de venta:** el comprobante que se imprime. No es una factura.
