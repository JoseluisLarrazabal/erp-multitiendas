import { expect, test } from "@playwright/test";
import { apiComo, CLAVE, iniciarSesionUI } from "../e2e/helpers";
import {
  cerrarCajaL1,
  equipoL1,
  fijarEquipoL1,
  lavanderia,
  resumenCajaL1,
  sesionAbiertaL1,
} from "../e2e/pos-helpers";
import { abrirCobro, agregar, buscarProducto, elegirCliente, foto, simularDolar } from "./util";

// Manual de lavandería: el empleado opera la caja del equipo L1 (orden nueva, cobro, boleta, órdenes, entrega, caja).
test.describe.configure({ mode: "serial" });
const ESTADO = "test-results/empleado-lavanderia.json";
test.use({ storageState: ESTADO });
test.beforeEach(({ page }) => simularDolar(page));

let equipoId = "";
const cliente = "Julia Mamani";
test.beforeAll(async ({ browser }) => {
  // Cuenta del empleado: no tiene sesión guardada por los E2E, así que entra una vez por la pantalla.
  const ctx = await browser.newContext({
    baseURL: "http://localhost:3000",
    storageState: { cookies: [], origins: [] },
  });
  const p = await ctx.newPage();
  await iniciarSesionUI(p, "empleado.lavanderia@erp.test", CLAVE);
  await expect(p).toHaveURL(/\/pos$/);
  await ctx.storageState({ path: ESTADO });
  await ctx.close();

  equipoId = (await equipoL1()).id;
  await cerrarCajaL1(equipoId);
  // Para repetir sin `supabase db reset`: las órdenes activas de una corrida anterior se anulan. En una base limpia no hay ninguna.
  const activas = await apiComo(
    "encargadoLavanderia",
    `ordenes?select=id&estado=in.(recibida,en_lavado,lista)`,
  );
  for (const o of activas.json as { id: string }[])
    await apiComo("encargadoLavanderia", "rpc/anular_orden", {
      metodo: "POST",
      cuerpo: { p_orden_id: o.id, p_motivo: "Limpieza" },
    });
  // Servicio por kilo (el seed solo trae servicios por prenda).
  const previo = await apiComo(
    "dueno",
    `productos?select=id&negocio_id=eq.${lavanderia}&codigo=eq.SRV-003`,
  );
  if (!(previo.json as unknown[]).length) {
    const cat = (await apiComo("dueno", `categorias?select=id&negocio_id=eq.${lavanderia}`))
      .json as { id: string }[];
    const c = await apiComo("dueno", "rpc/guardar_producto", {
      metodo: "POST",
      cuerpo: {
        p_negocio_id: lavanderia,
        p_datos: {
          codigo: "SRV-003",
          nombre: "Lavado por kilo",
          tipo: "servicio",
          unidad: "kg",
          categoria_id: cat[0]!.id,
        },
      },
    });
    expect(c.status, JSON.stringify(c.json)).toBeLessThan(300);
    const pr = await apiComo("dueno", "rpc/guardar_precios", {
      metodo: "POST",
      cuerpo: {
        p_negocio_id: lavanderia,
        p_items: [{ producto_id: c.json, moneda: "BOB", precios: { normal: 12, express: 20 } }],
      },
    });
    expect(pr.status, JSON.stringify(pr.json)).toBeLessThan(300);
  }
});

const ventasOffline = async () =>
  (await apiComo("dueno", "ventas?select=id&origen=eq.offline")).json as unknown[];

const catalogoListo = (page: import("@playwright/test").Page) =>
  expect(page.getByText(/productos en el catálogo/)).toBeVisible();
const abrirCajaUI = async (page: import("@playwright/test").Page, monto: string) => {
  await page.getByLabel("Efectivo inicial (Bs)").fill(monto);
  await page.getByRole("button", { name: "Abrir caja" }).click();
  await expect(buscarProducto(page)).toBeVisible();
  await catalogoListo(page);
};

test("lav-caja-cerrada", async ({ page }) => {
  await fijarEquipoL1(page, equipoId);
  await page.goto("/pos");
  const inicial = page.getByLabel("Efectivo inicial (Bs)");
  await expect(inicial).toBeVisible();
  await foto(page, "lav-caja-cerrada", [
    [inicial, 2],
    [page.getByRole("button", { name: "Abrir caja" }), 3],
  ]);
});

test("primera caja: orden nueva, cobro, boleta, movimiento y cierre", async ({ page }) => {
  test.setTimeout(90_000);
  await fijarEquipoL1(page, equipoId);
  await page.goto("/pos");
  await abrirCajaUI(page, "100");

  await agregar(page, "SRV-003");
  await page.getByLabel("Kg de Lavado por kilo").fill("3");
  await elegirCliente(page, cliente);
  const venta = page.getByRole("complementary", { name: "Venta" });
  const datos = page.getByRole("group", { name: "Datos de la orden" });
  await expect(page.getByTestId("total")).toHaveText("Bs 36,00");
  await page.getByLabel("Prendas", { exact: true }).fill("6");
  await page.getByLabel("Casillero (opcional)").fill("A1");
  await page.setViewportSize({ width: 1280, height: 1100 }); // la ficha de la orden alarga el panel: que el Total y Cobrar entren
  await foto(page, "lav-pantalla", [
    [page.getByRole("button", { name: "Cambiar equipo" }), 1, "der"],
    [page.getByRole("tablist", { name: "Lavandería" }), 2],
    [buscarProducto(page), 3],
    [venta.getByRole("heading", { name: /Venta actual/ }), 4],
    [venta.getByText("Cliente:"), 5],
    [datos, 6],
    [page.getByTestId("total"), 7],
    [venta.getByRole("button", { name: /^Cobrar/ }), 8],
  ]);

  // Orden completa: express, 6 prendas, casillero, fecha y nota.
  await page.getByRole("switch", { name: "Express" }).check();
  await page.getByLabel("Prendas", { exact: true }).fill("6");
  await page.getByLabel("Casillero (opcional)").fill("A1");
  await page.getByLabel("Nota (opcional)").fill("Camisas blancas");
  await expect(page.getByTestId("total")).toHaveText("Bs 60,00");
  await foto(page, "lav-nueva-orden", [
    [page.getByRole("tab", { name: "Nueva orden" }), 1],
    [buscarProducto(page), 2],
    [page.getByLabel("Kg de Lavado por kilo"), 3],
    [venta.getByText("Cliente:"), 4],
    [page.getByRole("switch", { name: "Express" }), 5],
    [page.getByLabel("Prendas", { exact: true }), 5],
    [page.getByLabel("Casillero (opcional)"), 5],
    [page.getByLabel("Fecha prometida"), 5],
    [page.getByLabel("Nota (opcional)"), 5],
    [venta.getByRole("button", { name: /^Cobrar/ }), 6],
  ]);

  await page.setViewportSize({ width: 1280, height: 800 });
  await abrirCobro(page);
  const cobro = page.getByRole("alertdialog", { name: "Cobrar venta" });
  await cobro.getByLabel("Efectivo recibido (Bs)").fill("100");
  await foto(page, "lav-cobro", [
    [cobro.locator("p.cifra").first(), 1],
    [cobro.getByLabel("Efectivo recibido (Bs)"), 2],
    [cobro.locator("p", { hasText: "Vuelto" }), 2],
    [cobro.getByLabel("Pago por QR (Bs)"), 2],
    [cobro.getByRole("button", { name: "Confirmar cobro" }), 3],
    [cobro.getByRole("button", { name: "Volver" }), 4],
  ]);
  await cobro.getByRole("button", { name: "Confirmar cobro" }).click();
  const boleta = page.getByRole("article", { name: /^Boleta L1-\d{6}$/ });
  await expect(boleta).toBeVisible();
  await foto(page, "lav-boleta", [
    [page.getByRole("status").filter({ hasText: /registrada/ }), 1],
    [boleta, 1],
    [page.getByRole("group", { name: "Tamaño de papel" }), 2],
    [page.getByRole("button", { name: "Imprimir" }), 3],
    [page.getByRole("button", { name: "Nueva orden" }), 4],
  ]);
  await page.getByRole("button", { name: "Nueva orden" }).click();

  // Movimiento y cierre de la caja (esperado se lee del servidor para dejar 5 de faltante).
  const modoCaja = page.getByRole("button", { name: "Caja", exact: true });
  await modoCaja.click();
  await page.getByLabel("Tipo", { exact: true }).selectOption("gasto");
  await page.getByLabel("Monto (Bs)").fill("25");
  await page.getByLabel("Motivo", { exact: true }).fill("Bolsas");
  await foto(page, "lav-movimiento-caja", [
    [modoCaja, 1],
    [page.getByLabel("Tipo", { exact: true }), 2],
    [page.getByLabel("Monto (Bs)"), 3],
    [page.getByLabel("Motivo", { exact: true }), 3],
    [page.getByRole("button", { name: "Registrar movimiento" }), 4],
    [page.getByRole("button", { name: "Volver a vender" }), 5],
  ]);
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  await expect(page.getByRole("list", { name: "Movimientos registrados" })).toBeVisible();
  const { esperado } = await resumenCajaL1(equipoId);
  await page.getByLabel("Efectivo contado (Bs)").fill(String(esperado - 5));
  await foto(page, "lav-cerrar-caja", [
    [modoCaja, 1],
    [page.getByLabel("Efectivo contado (Bs)"), 3],
    [page.getByRole("button", { name: "Cerrar caja" }).first(), 4],
  ]);
  await page.getByRole("button", { name: "Cerrar caja" }).first().click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cerrar caja" }).click();
  await expect(page.getByTestId("cierre-esperado")).toBeVisible();
  await foto(page, "lav-cierre-resultado", [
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

// Orden por RPC, sin pasar por la pantalla: distintos estados y fechas para la lista de órdenes.
async function ordenApi(cajaId: string, dias: number, estados: string[], express = false) {
  const hace = dias < 0 ? 5 : 0; // una orden atrasada nació días atrás: la fecha prometida no puede ser anterior a la venta
  const equipo = await equipoL1();
  const id = crypto.randomUUID();
  const r = await apiComo("encargadoLavanderia", "rpc/crear_orden", {
    metodo: "POST",
    cuerpo: {
      p_venta: {
        id,
        dispositivo_id: equipoId,
        caja_sesion_id: cajaId,
        numero: `L1-${String(equipo.ultimo_numero + 1).padStart(6, "0")}`,
        cliente_id: "f0000000-0000-0000-0000-000000000002",
        creada_en_cliente: new Date(Date.now() - hace * 86_400_000).toISOString(),
        descuento: 0,
        total: express ? 25 : 15,
        items: [
          {
            producto_id: "e0000000-0000-0000-0000-000000000009",
            lista: express ? "express" : "normal",
            cantidad: 1,
            precio_unitario: express ? 25 : 15,
            descuento: 0,
            serie_id: null,
          },
        ],
        pagos: [{ medio: "efectivo", monto: express ? 25 : 15 }],
      },
      p_orden: {
        express,
        prendas: 4,
        fecha_prometida: new Date(Date.now() + dias * 86_400_000).toISOString().slice(0, 10),
      },
    },
  });
  expect(r.status, JSON.stringify(r.json)).toBeLessThan(300);
  for (const e of estados)
    await apiComo("encargadoLavanderia", "rpc/cambiar_estado_orden", {
      metodo: "POST",
      cuerpo: { p_orden_id: id, p_estado: e },
    });
  return id;
}

test("segunda caja: órdenes, entrega y sin conexión", async ({ page, context }) => {
  test.setTimeout(90_000);
  await fijarEquipoL1(page, equipoId);
  await page.goto("/pos");
  await abrirCajaUI(page, "150");
  const cajaId = (await sesionAbiertaL1(equipoId))!;
  await ordenApi(cajaId, 2, ["en_lavado"]);
  await ordenApi(cajaId, -2, ["en_lavado", "lista"], true);
  // La orden de la primera caja sigue "Recibida".
  const pestanaOrdenes = page.getByRole("tab", { name: "Órdenes" });
  await pestanaOrdenes.click();
  const lista = page.getByRole("list", { name: "Órdenes" });
  await expect(lista.getByRole("listitem")).toHaveCount(3);
  const filas = lista.getByRole("listitem");
  const recibida = filas.filter({ has: page.getByText("Recibida", { exact: true }) });
  const lisFila = filas.filter({ has: page.getByText("Lista", { exact: true }) });
  await foto(page, "lav-ordenes", [
    [pestanaOrdenes, 1],
    [page.getByRole("searchbox", { name: "Buscar orden" }), 2],
    [recibida.getByText("Recibida"), 3],
    [filas.getByText("Express").first(), 3, "der"],
    [filas.getByText(/atrasada/).first(), 3],
    [recibida.getByRole("button", { name: /^Pasar a En lavado/ }), 4],
    [lisFila.getByRole("button", { name: /^Entregar/ }), 4],
  ]);

  // Entrega con carnet (el diálogo se cierra sin entregar: la orden sigue lista para el tablero).
  await lisFila.getByRole("button", { name: /^Entregar/ }).click();
  const d = page.getByRole("alertdialog", { name: /^Entregar L1-/ });
  await d.getByLabel("Quién retira").fill(cliente);
  await d.getByLabel("Con carnet").check();
  await d.getByLabel("Documento", { exact: true }).fill("1234567");
  await foto(page, "lav-entregar", [
    [d.getByLabel("Quién retira"), 2],
    [d.getByRole("group", { name: "Documento de retiro" }), 3],
    [d.getByLabel("Documento", { exact: true }), 3],
    [d.getByRole("button", { name: "Entregar" }), 4],
  ]);
  await d.getByRole("button", { name: "Cancelar" }).click();

  // Sin conexión: la orden queda guardada en el equipo.
  await page.getByRole("tab", { name: "Nueva orden" }).click();
  await agregar(page, "SRV-001");
  const antes = (await ventasOffline()).length;
  await context.setOffline(true);
  await page.getByLabel("Nombre", { exact: true }).fill("Rosa Mamani");
  await page.getByLabel("Prendas", { exact: true }).fill("2");
  await abrirCobro(page);
  const cobro = page.getByRole("alertdialog", { name: "Cobrar venta" });
  await cobro.getByLabel("Efectivo recibido (Bs)").fill("15");
  await cobro.getByRole("button", { name: "Confirmar cobro" }).click();
  await expect(page.getByRole("article", { name: /^Boleta L1-/ })).toBeVisible();
  await expect(page.getByText("1 venta sin enviar")).toBeVisible();
  await foto(page, "lav-sin-conexion", [
    [page.getByText(/Sin conexión\./), 1],
    [page.getByText("1 venta sin enviar"), 2],
    [page.getByRole("status").filter({ hasText: /guardada en este equipo/ }), 3],
  ]);
  await context.setOffline(false);
  await page.reload();
  await expect(buscarProducto(page)).toBeVisible();
  // El envío corre en segundo plano: se espera a que la venta exista en el servidor, no a que el aviso desaparezca.
  await expect
    .poll(async () => (await ventasOffline()).length, { timeout: 30_000 })
    .toBeGreaterThan(antes);
  await expect(page.getByText("1 venta sin enviar")).toHaveCount(0);
});
