import { expect, test } from "@playwright/test";
import { apiComo, rutaAuth } from "../e2e/helpers";
import { cerrarCaja, equipoC1, fijarEquipo, sesionAbierta } from "../e2e/pos-helpers";
import {
  abrirCobro,
  agregar,
  buscarProducto,
  crearCliente,
  elegirCliente,
  foto,
  simularDolar,
} from "./util";

// Manual del vendedor (tienda): pantalla del POS, caja, venta, cobro, nota, cierre.
test.describe.configure({ mode: "serial" });
test.use({ storageState: rutaAuth("vendedor") });
test.beforeEach(({ page }) => simularDolar(page));

let equipoId = "";
test.beforeAll(async () => {
  equipoId = (await equipoC1()).id;
  await cerrarCaja(equipoId);
});

async function activarCamara(activa: boolean) {
  const camara = (await apiComo("dueno", "productos?select=id&codigo=eq.CAM-001")).json as {
    id: string;
  }[];
  await apiComo("dueno", "rpc/desactivar_producto", {
    metodo: "POST",
    cuerpo: { p_producto_id: camara[0]!.id, p_activo: activa },
  });
}

const ventasOffline = async () =>
  (await apiComo("dueno", "ventas?select=id&origen=eq.offline")).json as unknown[];

const catalogoListo = (page: import("@playwright/test").Page) =>
  expect(page.getByText(/productos en el catálogo/)).toBeVisible();

test("pos-elegir-equipo", async ({ page }) => {
  await page.goto("/pos");
  await expect(page.getByRole("region", { name: "Elegir equipo" })).toBeVisible();
  await foto(page, "pos-elegir-equipo", [[page.getByRole("button", { name: /Caja 1/ }), 1]]);
});

test("pos-caja-cerrada y pos-cambiar-clave", async ({ page }) => {
  await fijarEquipo(page, equipoId);
  await page.goto("/pos");
  const inicial = page.getByLabel("Efectivo inicial (Bs)");
  await expect(inicial).toBeVisible();
  await foto(page, "pos-caja-cerrada", [
    [inicial, 2],
    [page.getByRole("button", { name: "Abrir caja" }), 3],
  ]);
  await page.getByRole("button", { name: "Cambiar contraseña" }).click();
  const d = page.getByRole("alertdialog", { name: "Cambiar contraseña" });
  await expect(d.getByLabel("Contraseña actual")).toBeVisible();
  await foto(page, "pos-cambiar-clave", [
    [d.getByLabel("Contraseña actual"), 2],
    [d.getByLabel("Contraseña nueva", { exact: true }), 3],
    [d.getByLabel("Repite la contraseña nueva"), 3],
    [d.getByRole("button", { name: "Cambiar contraseña" }), 4],
  ]);
});

test("venta en efectivo: buscador, pantalla, carrito, cobro, nota", async ({ page }) => {
  await activarCamara(true); // con la cámara activa, "ca" da 3 resultados
  await fijarEquipo(page, equipoId);
  await page.goto("/pos");
  await page.getByLabel("Efectivo inicial (Bs)").fill("100");
  await page.getByRole("button", { name: "Abrir caja" }).click();
  await expect(buscarProducto(page)).toBeVisible();
  await catalogoListo(page);

  await buscarProducto(page).fill("ca");
  await expect(page.getByRole("list", { name: "Resultados" }).getByRole("listitem")).toHaveCount(3);
  await foto(page, "pos-buscador-fotos", [
    [buscarProducto(page), 1],
    [page.getByRole("button", { name: /^Agregar/ }).first(), 2],
  ]);
  await buscarProducto(page).fill("");

  await agregar(page, "AUD-001");
  await agregar(page, "ACC-002", 2);
  await expect(page.getByTestId("total")).toHaveText("Bs 280,00");
  const lineas = page.getByRole("list", { name: "Carrito" });
  await foto(page, "pos-carrito", [
    [lineas.getByRole("listitem").first(), 1],
    [lineas.getByLabel(/^Cantidad de/).first(), 2],
    [lineas.getByLabel(/^Precio de/).first(), 3],
    [lineas.getByLabel(/^Lista de/).first(), 4],
    [lineas.getByLabel(/^Quitar/).first(), 5],
  ]);

  // La pantalla entera: con una búsqueda a la vista, para que se vean las fotos de los resultados.
  await buscarProducto(page).fill("ca");
  const venta = page.getByRole("complementary", { name: "Venta" });
  await foto(page, "pos-pantalla", [
    [page.getByText(/Caja 1 \(C1\)/), 1],
    [page.getByRole("group", { name: "Modo" }), 2],
    [buscarProducto(page), 3],
    [page.getByRole("list", { name: "Resultados" }), 4],
    [venta.getByRole("heading", { name: /Venta actual/ }), 5],
    [venta.getByText("Cliente:"), 6],
    [page.getByTestId("total"), 7],
    [venta.getByRole("button", { name: /^Cobrar/ }), 8],
  ]);
  await buscarProducto(page).fill("");

  await abrirCobro(page);
  const cobro = page.getByRole("alertdialog", { name: "Cobrar venta" });
  await cobro.getByLabel("Efectivo recibido (Bs)").fill("300");
  await expect(cobro.getByText("Bs 20,00")).toBeVisible();
  const marcasCobro = (): [import("@playwright/test").Locator, number][] => [
    [cobro.locator("p.cifra").first(), 1],
    [cobro.getByLabel("Efectivo recibido (Bs)"), 2],
    [cobro.locator("p", { hasText: "Vuelto" }), 2],
    [cobro.getByLabel("Pago por QR (Bs)"), 2],
    [cobro.getByRole("button", { name: "Confirmar cobro" }), 3],
    [cobro.getByRole("button", { name: "Volver" }), 4],
  ];
  await foto(page, "pos-cobro", marcasCobro());

  // Cobro mixto: 20 por QR y el resto en efectivo.
  await cobro.getByLabel("Pago por QR (Bs)").fill("20");
  await cobro.getByRole("checkbox").check();
  await cobro.getByLabel("Efectivo recibido (Bs)").fill("260");
  await foto(page, "pos-cobro-mixto", [
    [cobro.locator("p.cifra").first(), 1],
    [cobro.getByLabel("Pago por QR (Bs)"), 2],
    [cobro.getByRole("checkbox"), 2],
    [cobro.getByLabel("Efectivo recibido (Bs)"), 2],
    [cobro.getByRole("button", { name: "Confirmar cobro" }), 3],
    [cobro.getByRole("button", { name: "Volver" }), 4],
  ]);

  // La venta que queda registrada es en efectivo.
  await cobro.getByLabel("Pago por QR (Bs)").fill("");
  await cobro.getByLabel("Efectivo recibido (Bs)").fill("300");
  await cobro.getByRole("button", { name: "Confirmar cobro" }).click();
  const nota = page.getByRole("article", { name: /Nota de venta C1-\d{6}/ });
  await expect(nota).toBeVisible();
  await foto(page, "pos-nota", [
    [page.getByRole("status").filter({ hasText: /registrada/ }), 1],
    [nota, 1],
    [page.getByRole("group", { name: "Tamaño de papel" }), 2],
    [page.getByRole("button", { name: "Imprimir" }), 3],
    [page.getByRole("button", { name: "Nueva venta" }), 4],
  ]);
  await page.getByRole("button", { name: "Nueva venta" }).click();
});

test("pos-cliente-nuevo", async ({ page }) => {
  await fijarEquipo(page, equipoId);
  await page.goto("/pos");
  await catalogoListo(page);
  await agregar(page, "BAT-001");
  await page.getByRole("button", { name: "Elegir" }).click();
  await page.getByRole("button", { name: "Nuevo cliente" }).click();
  await page.getByLabel("Nombre del cliente").fill("Lucía Fernández");
  await page.getByLabel("CI o NIT").fill("7654321");
  await page.getByLabel("Teléfono").fill("70000006");
  await foto(page, "pos-cliente-nuevo", [
    [page.getByLabel("Nombre del cliente"), 4],
    [page.getByLabel("CI o NIT"), 4],
    [page.getByLabel("Teléfono"), 4],
    [page.getByRole("button", { name: "Guardar cliente" }), 5],
  ]);
  await page.reload(); // el carrito no se guarda: la venta de práctica se descarta
});

test("pos-movimiento-caja, pos-cerrar-caja y pos-cierre-resultado", async ({ page }) => {
  await fijarEquipo(page, equipoId);
  await page.goto("/pos");
  await catalogoListo(page);
  const modoCaja = page.getByRole("button", { name: "Caja", exact: true });
  await modoCaja.click();
  await page.getByLabel("Tipo", { exact: true }).selectOption("gasto");
  await page.getByLabel("Monto (Bs)").fill("25");
  await page.getByLabel("Motivo", { exact: true }).fill("Bolsas");
  await foto(page, "pos-movimiento-caja", [
    [modoCaja, 1],
    [page.getByLabel("Tipo", { exact: true }), 2],
    [page.getByLabel("Monto (Bs)"), 3],
    [page.getByLabel("Motivo", { exact: true }), 3],
    [page.getByRole("button", { name: "Registrar movimiento" }), 4],
    [page.getByRole("button", { name: "Volver a vender" }), 5],
  ]);
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  await expect(page.getByRole("list", { name: "Movimientos registrados" })).toBeVisible();

  // Esperado: 100 + 280 - 25 = 355. Se cuentan 350: falta 5.
  await page.getByLabel("Efectivo contado (Bs)").fill("350");
  await foto(page, "pos-cerrar-caja", [
    [modoCaja, 1],
    [page.getByLabel("Efectivo contado (Bs)"), 3],
    [page.getByRole("button", { name: "Cerrar caja" }).first(), 4],
  ]);
  await page.getByRole("button", { name: "Cerrar caja" }).first().click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cerrar caja" }).click();
  await expect(page.getByTestId("cierre-esperado")).toBeVisible();
  await foto(page, "pos-cierre-resultado", [
    [page.getByText("Efectivo inicial"), 1],
    [page.getByText("Ventas y movimientos en efectivo"), 2],
    [page.getByText("Efectivo esperado"), 3],
    [page.getByText("Efectivo contado"), 4],
    [page.getByTestId("cierre-diferencia").locator(".."), 5],
    [page.getByText("Cobrado por QR (neto)"), 6],
    [page.getByRole("button", { name: "Listo" }), 7],
  ]);
  await page.getByRole("button", { name: "Listo" }).click();
});

// Segunda caja del día: lo que sigue necesita la caja abierta y se deja abierta para los tableros del panel.
test("pos-consulta-rapida, pos-reserva, pos-cobro-cuota y pos-sin-conexion", async ({
  page,
  context,
}) => {
  test.setTimeout(90_000);
  // Sin la cámara la búsqueda "ca" da 2 resultados.
  await activarCamara(false);
  await cerrarCaja(equipoId); // no hace nada en una corrida limpia; deja repetir este test
  await fijarEquipo(page, equipoId);
  await page.goto("/pos");
  await page.getByLabel("Efectivo inicial (Bs)").fill("150");
  await page.getByRole("button", { name: "Abrir caja" }).click();
  await expect(buscarProducto(page)).toBeVisible();
  await catalogoListo(page);

  // Consulta rápida.
  await page.getByRole("button", { name: "Consulta rápida" }).click();
  const consultar = buscarProducto(page);
  await consultar.fill("ca");
  const resultados = page.getByRole("list", { name: "Resultados" });
  await expect(resultados.getByRole("listitem")).toHaveCount(2);
  await foto(page, "pos-consulta-rapida", [
    [page.getByRole("button", { name: "Consulta rápida" }), 1],
    [consultar, 2],
    [resultados.locator("dl").first(), 3, "der"],
    [resultados.locator("dl").nth(1), 3, "der"],
    [page.getByRole("button", { name: "Vender", exact: true }), 4],
  ]);
  await page.getByRole("button", { name: "Vender", exact: true }).click();

  // Reservas: una ya hecha y el formulario de otra.
  const nombre = "Rosa Mamani";
  const clienteId = await crearCliente(nombre);
  const parlante = (await apiComo("dueno", "productos?select=id,nombre&codigo=eq.PAR-001"))
    .json as { id: string; nombre: string }[];
  const reloj = (await apiComo("dueno", "productos?select=id&codigo=eq.REL-001")).json as {
    id: string;
  }[];
  const previa = await apiComo("vendedor", "rpc/crear_reserva", {
    metodo: "POST",
    cuerpo: {
      p_reserva: {
        id: crypto.randomUUID(),
        dispositivo_id: equipoId,
        caja_sesion_id: (await sesionAbierta(equipoId))!,
        cliente_id: clienteId,
        producto_id: reloj[0]!.id,
        cantidad: 1,
        precio_acordado: 85,
        anticipo: 30,
        medio: "efectivo",
      },
    },
  });
  expect(previa.status, JSON.stringify(previa.json)).toBeLessThan(300);
  const botonReservas = page.getByRole("button", { name: "Reservas" });
  await botonReservas.click();
  const form = page.getByRole("form", { name: "Nueva reserva" });
  await elegirCliente(page, nombre, form);
  await form.getByRole("searchbox", { name: "Producto" }).fill("PAR-001");
  await form.getByRole("button", { name: new RegExp(parlante[0]!.nombre) }).click();
  await form.getByLabel("Cantidad").fill("1");
  await form.getByLabel("Precio acordado (Bs)").fill("190");
  await form.getByLabel("Anticipo (Bs)").fill("50");
  await expect(page.getByRole("listitem", { name: `Reserva de ${nombre}` }).first()).toBeVisible();
  await foto(page, "pos-reserva", [
    [botonReservas, 1],
    [form.getByText("Cliente:"), 2],
    [form.locator("label[for=reserva-producto]"), 2],
    [form.getByLabel("Cantidad"), 2],
    [form.getByLabel("Precio acordado (Bs)"), 2],
    [form.getByLabel("Anticipo (Bs)"), 3],
    [form.getByLabel("Anticipo recibido por"), 3],
    [form.getByRole("button", { name: "Reservar y cobrar anticipo" }), 4],
  ]);

  // Cobro de una cuota del crédito que dejó el encargado.
  await page.getByRole("button", { name: "Cuotas" }).click();
  await elegirCliente(page, "Carlos Condori", page.getByRole("region", { name: "Cobrar cuotas" }));
  await page
    .getByRole("button", { name: /Cobrar cuota de/ })
    .first()
    .click();
  const cuota = page.getByRole("alertdialog", { name: "Cobrar cuota" });
  await cuota.getByLabel("Pago por QR (Bs)").fill("10");
  await cuota.getByRole("checkbox").check();
  await foto(page, "pos-cobro-cuota", [
    [cuota.getByLabel("Monto a cobrar (Bs)"), 4],
    [cuota.getByLabel("Pago por QR (Bs)"), 5],
    [cuota.getByLabel("Efectivo recibido (Bs)"), 5],
    [cuota.getByRole("button", { name: "Confirmar cobro" }), 6],
  ]);
  await cuota.getByRole("button", { name: "Volver" }).click();
  await page.getByRole("button", { name: "Vender", exact: true }).click();

  // Sin conexión: una venta por QR queda guardada en el equipo.
  await agregar(page, "REL-001");
  const antes = (await ventasOffline()).length;
  await context.setOffline(true);
  await abrirCobro(page);
  const cobro = page.getByRole("alertdialog", { name: "Cobrar venta" });
  await cobro.getByRole("button", { name: "Todo QR" }).click();
  await cobro.getByRole("button", { name: "Confirmar cobro" }).click();
  await expect(page.getByRole("article", { name: /Nota de venta/ })).toBeVisible();
  await page.getByRole("button", { name: "Nueva venta" }).click();
  await agregar(page, "BAT-001");
  await expect(page.getByText("1 venta sin enviar")).toBeVisible();
  await foto(page, "pos-sin-conexion", [
    [page.getByText(/Sin conexión\./), 1],
    [page.getByText("1 venta sin enviar"), 2],
    [
      page.getByRole("complementary", { name: "Venta" }).getByRole("button", { name: /^Cobrar/ }),
      3,
    ],
  ]);

  // Al volver la red la venta se envía sola (queda "por revisar" en el panel).
  await context.setOffline(false);
  await page.reload();
  await expect(buscarProducto(page)).toBeVisible();
  // El envío corre en segundo plano: se espera a que la venta exista en el servidor, no a que el aviso desaparezca.
  await expect
    .poll(async () => (await ventasOffline()).length, { timeout: 30_000 })
    .toBeGreaterThan(antes);
  await expect(page.getByText("1 venta sin enviar")).toHaveCount(0);
});
