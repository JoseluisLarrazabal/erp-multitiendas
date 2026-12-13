import { expect, test } from "@playwright/test";
import { abrirCaja, equipoPropio, rutaAuth } from "../e2e/helpers";
import { ubicaciones } from "../e2e/inventario-helpers";
import { fijarEquipo, tienda } from "../e2e/pos-helpers";
import { abrirCobro, agregar, crearCliente, elegirCliente, foto, simularDolar } from "./util";

// Manuales del encargado y del vendedor: descuento general, venta a crédito y cobro de una cuota (caja C2 de la tienda).
test.describe.configure({ mode: "serial" });
test.use({ storageState: rutaAuth("encargadoTienda") });
test.beforeEach(({ page }) => simularDolar(page));

const nombre = "Carlos Condori";
let equipoId = "";
test.beforeAll(async () => {
  const u = await ubicaciones();
  const equipo = await equipoPropio(tienda, u.tienda, "C2", "Caja 2");
  equipoId = equipo.id;
  await abrirCaja(tienda, equipo);
  await crearCliente(nombre, { ci_nit: "1234567", telefono: "70000004" });
});

test("pos-descuento-general y pos-descuento-general-encargado", async ({ page }) => {
  await fijarEquipo(page, equipoId);
  await page.goto("/pos");
  await expect(page.getByText(/productos en el catálogo/)).toBeVisible();
  await agregar(page, "AUD-001");
  await agregar(page, "REL-001");
  const venta = page.getByRole("complementary", { name: "Venta" });
  const unidad = venta.getByRole("group", { name: "Unidad del descuento" });
  await unidad.getByRole("button", { name: "%" }).click();
  const campo = venta.getByLabel("Descuento general (%)");
  await campo.fill("5");
  await expect(venta.getByText("Desc. general").first()).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 1250 }); // que el panel entero, con el botón Cobrar, quede a la vista
  const titulo = venta.getByText("Descuento general (toda la venta)");
  await foto(page, "pos-descuento-general", [
    [titulo, 1],
    [unidad, 2, "izq"],
    [campo, 3, "der"],
    [venta.getByText("Desc. general").first(), 4, "der"],
    [page.getByTestId("total"), 5],
  ]);
  await foto(page, "pos-descuento-general-encargado", [
    [unidad, 2, "izq"],
    [campo, 3, "der"],
    [venta.getByText("Descuento general", { exact: true }).last(), 4, "izq"],
    [page.getByTestId("total"), 4],
  ]);
  await page.reload(); // se descarta la venta de práctica
});

test("pos-credito, pos-cobro-cuota-encargado y la cuota pagada", async ({ page }) => {
  test.setTimeout(90_000);
  await fijarEquipo(page, equipoId);
  await page.goto("/pos");
  await expect(page.getByText(/productos en el catálogo/)).toBeVisible();
  await agregar(page, "TAB-001", 2);
  await page.getByRole("checkbox", { name: /Vender a crédito/ }).click();
  await expect(page.getByRole("checkbox", { name: /Vender a crédito/ })).toBeChecked();
  await elegirCliente(page, nombre);
  await page.getByLabel("Cuotas (1 a 12)").fill("3");
  await page.getByLabel("Cédula de identidad").check();
  await page.getByLabel("Pagaré firmado").check();
  const plan = page.getByLabel("Plan de cuotas");
  await expect(plan).toContainText("Cuota 1:");
  // Ventana alta: el plan de cuotas queda debajo de los documentos y no debe salir cortado.
  await page.setViewportSize({ width: 1280, height: 1250 });
  const venta = page.getByRole("complementary", { name: "Venta" });
  await foto(page, "pos-credito", [
    [venta.getByText("Cliente:"), 1],
    [page.getByRole("checkbox", { name: /Vender a crédito/ }), 2],
    [page.getByLabel("Inicial (Bs)"), 3],
    [page.getByLabel("Cuotas (1 a 12)"), 3],
    [page.getByRole("group", { name: "Documentos del crédito" }), 4],
    [plan, 5],
    [venta.getByRole("button", { name: /^Cobrar/ }), 6],
  ]);
  await page.setViewportSize({ width: 1280, height: 800 });

  await abrirCobro(page);
  await page
    .getByRole("alertdialog", { name: "Cobrar la inicial del crédito" })
    .getByRole("button", { name: "Confirmar cobro" })
    .click();
  await expect(page.getByRole("article", { name: /Nota de venta C2-\d{6}/ })).toBeVisible();
  await page.getByRole("button", { name: "Nueva venta" }).click();

  await page.getByRole("button", { name: "Cuotas" }).click();
  await elegirCliente(page, nombre, page.getByRole("region", { name: "Cobrar cuotas" }));
  await page
    .getByRole("button", { name: /Cobrar cuota de/ })
    .first()
    .click();
  const cuota = page.getByRole("alertdialog", { name: "Cobrar cuota" });
  await cuota.getByLabel("Pago por QR (Bs)").fill("10");
  await cuota.getByRole("checkbox").check();
  await foto(page, "pos-cobro-cuota-encargado", [
    [cuota.getByLabel("Monto a cobrar (Bs)"), 4],
    [cuota.getByLabel("Pago por QR (Bs)"), 5],
    [cuota.getByRole("button", { name: "Todo QR" }), 5],
    [cuota.getByLabel("Efectivo recibido (Bs)"), 5],
    [cuota.getByRole("checkbox"), 6],
    [cuota.getByRole("button", { name: "Confirmar cobro" }), 7],
  ]);
  // Se deja una cuota cobrada para que el detalle del crédito muestre un pago.
  await cuota.getByRole("button", { name: "Confirmar cobro" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Cuota cobrada" })).toBeVisible();
});
