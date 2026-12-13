import { randomUUID } from "node:crypto";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { apiComo, ir, NEGOCIOS, rutaAuth } from "../e2e/helpers";
import { ubicaciones } from "../e2e/inventario-helpers";
import { tienda } from "../e2e/pos-helpers";
import { foto, simularDolar, type Marca } from "./util";

// Capturas del panel (dueño, encargado, contador y frial). Los datos los deja 05-datos-panel y los de los POS 02 a 04.
type Cuenta = "dueno" | "encargadoTienda" | "encargadoLavanderia" | "contador";
const LAV = NEGOCIOS.lavanderia.id;
const FRIAL = NEGOCIOS.frial.id;

async function panel(
  browser: Browser,
  cuenta: Cuenta,
  negocio: string = tienda,
  alto = 800,
): Promise<Page> {
  const ctx = await browser.newContext({
    storageState: rutaAuth(cuenta),
    baseURL: "http://localhost:3000",
    viewport: { width: 1280, height: alto },
  });
  await ctx.addCookies([
    { name: "negocio_activo", value: negocio, domain: "localhost", path: "/" },
  ]);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  await simularDolar(page);
  return page;
}
const idDe = async (tabla: string, filtro: string) =>
  ((await apiComo("dueno", `${tabla}?select=id&${filtro}`)).json as { id: string }[])[0]!.id;
const menu = (p: Page, nombre: string) =>
  p.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: nombre, exact: true });
const titulo = (p: Page, nombre: string) => p.getByRole("heading", { name: nombre, exact: true });
const etiqueta = (p: Page, t: string) =>
  p.locator("label", { hasText: new RegExp(`^${t}$`) }).first();
const elegirProducto = async (p: Page, etiqueta: string, codigo: string, nombre: RegExp) => {
  await p.getByRole("combobox", { name: etiqueta }).fill(codigo);
  await p.getByRole("option", { name: nombre }).click();
};

test("frial-venta-kg", async ({ browser }) => {
  const page = await panel(browser, "dueno", FRIAL);
  const f1 = await idDe("dispositivos", `negocio_id=eq.${FRIAL}&prefijo=eq.F1`);
  const abierta = (
    (
      await apiComo("dueno", "rpc/caja_sesion_abierta", {
        metodo: "POST",
        cuerpo: { p_dispositivo_id: f1 },
      })
    ).json as { id: string }[]
  )[0];
  if (abierta)
    await apiComo("dueno", "rpc/cerrar_caja", {
      metodo: "POST",
      cuerpo: { p_sesion_id: abierta.id, p_monto_contado: 0 },
    });
  await page.addInitScript(
    ([k, v]) => localStorage.setItem(k!, v!),
    [`erp:pos:equipo:${FRIAL}`, f1],
  );
  await page.goto("/pos");
  await page.getByLabel("Efectivo inicial (Bs)").fill("0");
  await page.getByRole("button", { name: "Abrir caja" }).click();
  await expect(page.getByText(/productos en el catálogo/)).toBeVisible();
  await page.getByRole("searchbox", { name: "Buscar producto" }).fill("COR-001");
  await page.keyboard.press("Enter");
  const kg = page.getByLabel("Kg de Lomo de res");
  await kg.fill("1,250");
  await expect(page.getByTestId("total")).not.toHaveText("Bs 0,00");
  await foto(page, "frial-venta-kg", [
    [kg, 2],
    [page.getByRole("button", { name: /^Cobrar/ }).first(), 3],
  ]);
  const s = (
    (
      await apiComo("dueno", "rpc/caja_sesion_abierta", {
        metodo: "POST",
        cuerpo: { p_dispositivo_id: f1 },
      })
    ).json as { id: string }[]
  )[0]!;
  await apiComo("dueno", "rpc/cerrar_caja", {
    metodo: "POST",
    cuerpo: { p_sesion_id: s.id, p_monto_contado: 0 },
  });
});

test("panel-vencimientos", async ({ browser }) => {
  const page = await panel(browser, "dueno", FRIAL);
  await ir(page, "/panel/inventario/vencimientos");
  const lista = page.getByRole("list", { name: "Lotes por vencer" });
  await expect(lista.getByRole("listitem")).toHaveCount(2);
  await foto(page, "panel-vencimientos", [
    [page.getByRole("navigation", { name: "Plazo" }), 2],
    [lista, 3],
  ]);
});

test("panel-inicio", async ({ browser }) => {
  const page = await panel(browser, "dueno", tienda, 1250);
  await ir(page, "/panel");
  const region = (n: string) => page.getByRole("region", { name: n });
  await expect(region("Stock bajo").getByText("Parlante portátil")).toBeVisible();
  await foto(page, "panel-inicio", [
    [page.getByRole("link", { name: "Abrir punto de venta" }).last(), 1],
    [region("Ventas de hoy"), 2],
    [region("Por atender"), 3],
    [region("Cajas abiertas"), 4],
    [region("Créditos y pagos"), 5],
    [region("Stock bajo"), 6],
    [page.getByRole("navigation", { name: "Principal" }), 7],
    [page.getByLabel("Negocio activo"), 8],
  ]);
});

test("panel-inicio-contador", async ({ browser }) => {
  const page = await panel(browser, "contador", tienda, 1000);
  await ir(page, "/panel");
  const region = (n: string) => page.getByRole("region", { name: n });
  await foto(page, "panel-inicio-contador", [
    // El contador tiene un solo negocio: no hay selector "Negocio activo", pero sí el recuadro con el nombre del negocio.
    [page.locator("div.bg-card.rounded-\\[10px\\]").first(), 1],
    [page.getByRole("navigation", { name: "Principal" }), 2],
    [page.getByRole("link", { name: "Ver reportes" }), 3],
    [region("Ventas de hoy"), 4],
    [region("Por atender"), 5],
    [region("Cajas abiertas"), 6],
  ]);
});

test("panel-inicio-lavanderia", async ({ browser }) => {
  const page = await panel(browser, "encargadoLavanderia", LAV, 1250);
  await ir(page, "/panel");
  const region = (n: string) => page.getByRole("region", { name: n });
  await foto(page, "panel-inicio-lavanderia", [
    [region("Por atender"), 1],
    [region("Órdenes listas"), 2],
    [region("Cajas abiertas"), 3],
    [region("Pagos a proveedores"), 4],
  ]);
});

test("panel-reportes y panel-reportes-encargado", async ({ browser }) => {
  for (const [cuenta, nombre] of [
    ["contador", "panel-reportes"],
    ["dueno", "panel-reportes-encargado"],
  ] as const) {
    const page = await panel(browser, cuenta);
    await ir(page, "/panel/reportes");
    await page
      .getByRole("navigation", { name: "Atajos de fecha" })
      .getByRole("link", { name: "Este mes" })
      .click();
    await expect(page.getByRole("region", { name: "Tabla de Ventas" })).toBeVisible();
    const atajos = page.getByRole("navigation", { name: "Atajos de fecha" });
    const base: Marca[] = [
      [page.getByRole("navigation", { name: "Reporte" }), 2],
      [page.getByRole("textbox", { name: "Desde" }), 3],
      [atajos, 3],
    ];
    const aplicar = page.getByRole("button", { name: "Aplicar" });
    const excel = page.getByRole("button", { name: "Descargar Excel" });
    await foto(
      page,
      nombre,
      cuenta === "contador"
        ? [
            [menu(page, "Reportes"), 1, "izq"],
            ...base,
            [page.getByLabel("Agrupar por"), 4],
            [aplicar, 5],
            [excel, 6],
          ]
        : [...base, [aplicar, 4], [excel, 5]],
    );
  }
});

test("panel-cajas", async ({ browser }) => {
  const page = await panel(browser, "contador");
  await ir(page, "/panel/cajas");
  const lista = page.getByRole("list", { name: "Cajas" });
  await foto(page, "panel-cajas", [
    [menu(page, "Cajas"), 1, "izq"],
    [lista.getByText("Abrió").first(), 2],
    [lista.getByText("Esperado").first(), 3],
    [lista.getByRole("listitem").first(), 4],
  ]);
});

test("panel-caja-detalle-encargado", async ({ browser }) => {
  const page = await panel(browser, "dueno", tienda, 1450); // con retiro y dos ventas la lista "Ventas" tiene que entrar entera
  const c3 = await idDe("dispositivos", `negocio_id=eq.${tienda}&prefijo=eq.C3`);
  const sesion = await idDe("caja_sesiones", `dispositivo_id=eq.${c3}&order=abierta_en.desc`);
  await ir(page, `/panel/cajas/${sesion}`);
  const t = (x: string) => page.getByText(x, { exact: true });
  await foto(page, "panel-caja-detalle-encargado", [
    [t("Apertura"), 3],
    [t("Cierre"), 3],
    [titulo(page, "Arqueo"), 4],
    [t("Esperado al cierre"), 5],
    [t("Contado"), 5],
    [t("Diferencia"), 5],
    [t("QR (cobrado menos devuelto)"), 6],
    [titulo(page, "Movimientos"), 6],
    [page.getByRole("heading", { name: /^Ventas \(/ }), 6],
  ]);
});

test("panel-caja-detalle (contador)", async ({ browser }) => {
  const page = await panel(browser, "contador", tienda, 1250);
  const c3 = await idDe("dispositivos", `negocio_id=eq.${tienda}&prefijo=eq.C3`);
  await ir(
    page,
    `/panel/cajas/${await idDe("caja_sesiones", `dispositivo_id=eq.${c3}&order=abierta_en.desc`)}`,
  );
  const t = (x: string) => page.getByText(x, { exact: true });
  await foto(page, "panel-caja-detalle", [
    [t("Efectivo inicial"), 1],
    [t("Ventas en efectivo"), 2],
    [t("Esperado al cierre"), 3],
    [t("Contado"), 4],
    [t("Diferencia"), 5],
  ]);
});

test("panel-kardex (contador)", async ({ browser }) => {
  const page = await panel(browser, "contador");
  await ir(
    page,
    `/panel/inventario/${await idDe("productos", `negocio_id=eq.${tienda}&codigo=eq.AUD-001`)}`,
  );
  await foto(page, "panel-kardex", [
    [menu(page, "Inventario"), 1, "izq"],
    [page.getByLabel("Ubicación"), 3],
    [page.getByRole("button", { name: "Descargar Excel" }), 4],
  ]);
});

test("panel-creditos y panel-creditos-encargado", async ({ browser }) => {
  const cont = await panel(browser, "contador", tienda, 1000);
  await ir(cont, "/panel/creditos");
  await expect(cont.getByRole("list", { name: "Cuotas vencidas" })).toBeVisible();
  await foto(cont, "panel-creditos", [
    [menu(cont, "Créditos"), 1, "izq"],
    [titulo(cont, "Saldo por cliente"), 2],
    [titulo(cont, "Cuotas vencidas"), 2],
    [cont.getByRole("list", { name: "Saldo por cliente" }).getByRole("listitem").first(), 3],
  ]);
  const page = await panel(browser, "encargadoTienda", tienda, 1450);
  await ir(page, "/panel/creditos");
  await foto(page, "panel-creditos-encargado", [
    [titulo(page, "Cuotas vencidas"), 1],
    [titulo(page, "Saldo por cliente"), 2],
    [titulo(page, "Cargar saldo inicial"), 3],
    [titulo(page, "Parámetros del crédito"), 4],
  ]);
});

test("panel-credito-detalle", async ({ browser }) => {
  const page = await panel(browser, "encargadoTienda", tienda, 1450);
  await ir(page, "/panel/creditos");
  await page.getByRole("link", { name: /Venta a crédito C2-000001/ }).click();
  await expect(page.getByRole("heading", { name: "Crédito", exact: true })).toBeVisible();
  const r = (n: string) => page.getByRole("region", { name: n });
  await foto(page, "panel-credito-detalle", [
    [r("Cuotas"), 1],
    [r("Pagos"), 2],
    [page.getByText("Saldo", { exact: true }), 3],
    [r("Documentos del crédito"), 4],
    [page.getByRole("button", { name: "Imprimir plan" }), 5],
    [r("Anular último pago"), 6],
  ]);
});

test("panel-reconciliacion y panel-reconciliacion-encargado", async ({ browser }) => {
  for (const [cuenta, nombre] of [
    ["contador", "panel-reconciliacion"],
    ["dueno", "panel-reconciliacion-encargado"],
  ] as const) {
    const page = await panel(browser, cuenta, tienda, 1250);
    await ir(page, "/panel/reconciliacion");
    const lista = page.getByRole("list", { name: "Ventas a revisar" });
    const marcar = lista.getByRole("button", { name: "Marcar revisada" }).first();
    const qr = lista.getByRole("button", { name: "QR cobrado" }).first();
    const noLlego = lista.getByRole("button", { name: "QR no llegó" }).first();
    await foto(
      page,
      nombre,
      cuenta === "contador"
        ? [
            [menu(page, "Reconciliación"), 1, "izq"],
            [titulo(page, "Ventas a revisar"), 2],
            [marcar, 3],
            [qr, 5],
            [noLlego, 5],
          ]
        : [
            [titulo(page, "Ventas a revisar"), 1],
            [marcar, 2],
            [lista.getByText("QR pendiente de verificar").first(), 3],
            [qr, 4],
            [noLlego, 4],
            [titulo(page, "Caja por revisar"), 5],
            [titulo(page, "Stock negativo"), 6],
          ],
    );
  }
});

test("panel-venta-detalle (contador)", async ({ browser }) => {
  const page = await panel(browser, "contador", tienda, 1000);
  await ir(
    page,
    `/panel/ventas/${await idDe("ventas", `negocio_id=eq.${tienda}&numero=eq.C3-000004`)}`,
  );
  await expect(
    page.getByRole("list", { name: "Líneas de la venta" }).getByRole("listitem"),
  ).toHaveCount(2);
  await expect(page.getByRole("list", { name: "Pagos" }).getByRole("listitem")).toHaveCount(2);
  await foto(page, "panel-venta-detalle", [
    [titulo(page, "Venta"), 1],
    [page.getByRole("list", { name: "Líneas de la venta" }), 2],
    [page.getByRole("list", { name: "Pagos" }), 3],
  ]);
});

test("panel-venta-detalle-encargado y panel-venta-devolver", async ({ browser }) => {
  const page = await panel(browser, "dueno", tienda, 1250);
  await ir(
    page,
    `/panel/ventas/${await idDe("ventas", `negocio_id=eq.${tienda}&numero=eq.C1-000001`)}`,
  );
  await foto(page, "panel-venta-detalle-encargado", [
    [page.getByText("Completada", { exact: true }), 1, "der"],
    [page.getByRole("list", { name: "Líneas de la venta" }), 2],
    [page.getByRole("list", { name: "Pagos" }), 3],
    [page.getByText(/ya se cerró: no se puede anular/), 4],
  ]);
  const form = page.getByRole("form", { name: "Devolver venta" });
  await form.getByLabel("Cantidad a devolver de Audífonos inalámbricos").fill("1");
  await form.getByLabel("Motivo de la devolución").fill("El cliente cambió de modelo");
  await foto(page, "panel-venta-devolver", [
    [titulo(page, "Devolver"), 1],
    [form.getByRole("list", { name: "Líneas a devolver" }), 2],
    [form.getByLabel("Caja que devuelve"), 3],
    [form.getByLabel("Medio preferido"), 4],
    [form.getByLabel("Motivo de la devolución"), 5],
    [form.getByRole("button", { name: "Devolver" }), 5],
  ]);
});

test("panel-ordenes", async ({ browser }) => {
  const page = await panel(browser, "encargadoLavanderia", LAV);
  await ir(page, "/panel/ordenes");
  await foto(page, "panel-ordenes", [
    [page.getByRole("searchbox", { name: "Número o cliente" }), 2],
    [page.getByLabel("Estado"), 2],
    [page.getByRole("list", { name: "Órdenes" }), 3],
  ]);
});

test("panel-inventario-entrada y panel-inventario-salida", async ({ browser }) => {
  const page = await panel(browser, "encargadoTienda");
  await ir(page, "/panel/inventario/entrada");
  await elegirProducto(page, "Producto", "AUD-001", /Audífonos inalámbricos/);
  await page.getByLabel("Ubicación").selectOption({ label: "Tienda" });
  await page.getByLabel("Cantidad").fill("5");
  await page.getByLabel("Costo unitario en Bs (opcional)").fill("70");
  await page.getByLabel("Motivo (opcional)").fill("Reposición de la semana");
  await foto(page, "panel-inventario-entrada", [
    [etiqueta(page, "Producto"), 2],
    [page.getByLabel("Ubicación"), 3],
    [page.getByLabel("Cantidad"), 3],
    [page.getByLabel("Costo unitario en Bs (opcional)"), 4],
    [page.getByLabel("Motivo (opcional)"), 6],
    [page.getByRole("button", { name: "Registrar entrada" }), 6],
  ]);
  await ir(page, "/panel/inventario/salida");
  await page.getByLabel("Tipo").selectOption({ label: "Dañado" });
  await elegirProducto(page, "Producto", "REL-001", /Reloj deportivo/);
  await page.getByLabel("Ubicación").selectOption({ label: "Tienda" });
  await page.getByLabel("Cantidad").fill("1");
  await page
    .getByLabel("Motivo", { exact: true })
    .fill("Se cayó de la vitrina y se rompió la pantalla");
  await foto(page, "panel-inventario-salida", [
    [page.getByLabel("Tipo"), 2],
    [etiqueta(page, "Producto"), 3],
    [page.getByLabel("Cantidad"), 3],
    [page.getByLabel("Motivo", { exact: true }), 4],
    [page.getByRole("button", { name: "Registrar", exact: true }), 5],
  ]);
});

test("panel-inventario-conteo", async ({ browser }) => {
  const page = await panel(browser, "encargadoTienda", tienda, 1000);
  await ir(page, "/panel/inventario/conteo");
  await page.getByLabel("Ubicación a contar").selectOption({ label: "Tienda" });
  await page.getByRole("searchbox", { name: "Buscar" }).fill("Orion");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(
    page.getByRole("list", { name: "Productos a contar" }).getByRole("listitem"),
  ).toHaveCount(4);
  const campos = page.getByRole("list", { name: "Productos a contar" }).getByRole("textbox");
  for (const [i, v] of ["78", "23", "41"].entries()) await campos.nth(i + 1).fill(v);
  await foto(page, "panel-inventario-conteo", [
    [page.getByLabel("Ubicación a contar"), 2],
    [campos.nth(1), 3],
    [campos.nth(2), 3],
    [campos.nth(3), 3],
    [page.getByRole("button", { name: /Revisar diferencias/ }), 4],
  ]);
});

test("panel-kardex-encargado", async ({ browser }) => {
  const page = await panel(browser, "encargadoTienda");
  const u = await ubicaciones();
  const aud = await idDe("productos", `negocio_id=eq.${tienda}&codigo=eq.AUD-001`);
  const r = await apiComo("encargadoTienda", "rpc/ajustar_inventario", {
    metodo: "POST",
    cuerpo: {
      p_operacion_id: randomUUID(),
      p_negocio_id: tienda,
      p_producto_id: aud,
      p_ubicacion_id: u.tienda,
      p_tipo: "ajuste",
      p_cantidad: -1,
      p_motivo: "Conteo: faltó una unidad",
    },
  });
  expect(r.status, JSON.stringify(r.json)).toBeLessThan(300);
  await ir(page, `/panel/inventario/${aud}`);
  const lista = page.getByRole("list", { name: "Movimientos" });
  await foto(page, "panel-kardex-encargado", [
    [lista.getByRole("listitem").first(), 2],
    [page.getByLabel("Ubicación"), 3],
    [page.getByRole("button", { name: "Descargar Excel" }), 4],
  ]);
});

test("panel-insumo-consumo", async ({ browser }) => {
  const page = await panel(browser, "encargadoLavanderia", LAV);
  await ir(page, "/panel/inventario/salida?tipo=consumo");
  await elegirProducto(page, "Insumo", "INS-001", /Detergente líquido/);
  await page.getByLabel("Cantidad").fill("3");
  await page.getByLabel("Motivo", { exact: true }).fill("Lavado de la mañana");
  await foto(page, "panel-insumo-consumo", [
    [etiqueta(page, "Insumo"), 2],
    [page.getByLabel("Cantidad"), 2],
    [page.getByLabel("Motivo", { exact: true }), 3],
    [page.getByRole("button", { name: "Registrar", exact: true }), 3],
  ]);
});

test("panel-compra-nueva y panel-proveedores", async ({ browser }) => {
  const page = await panel(browser, "encargadoTienda");
  await ir(page, "/panel/compras/nueva");
  await page
    .getByLabel("Proveedor", { exact: true })
    .selectOption({ label: "Distribuidora Andina" });
  await page.getByLabel("Ubicación de entrada").selectOption({ label: "Tienda" });
  await page.getByLabel("Condición").selectOption("contado");
  await elegirProducto(page, "Producto", "BAT-001", /Batería externa/);
  await page.getByLabel("Cantidad").fill("10");
  await page.getByLabel(/Costo unitario/).fill("22,5");
  const form = page.getByRole("form", { name: "Registrar compra" });
  await foto(page, "panel-compra-nueva", [
    [page.getByLabel("Proveedor", { exact: true }), 2],
    [page.getByLabel("Ubicación de entrada"), 2],
    [page.getByLabel("Condición"), 3],
    [page.getByLabel("Medio de pago"), 4],
    [page.getByLabel("Cantidad"), 5],
    [page.getByLabel(/Costo unitario/), 5],
    [form.getByRole("button", { name: "Registrar compra" }), 6],
  ]);
  await ir(page, "/panel/proveedores");
  await foto(page, "panel-proveedores", [
    [
      page
        .getByRole("button", { name: "Nuevo proveedor" })
        .or(titulo(page, "Nuevo proveedor"))
        .first(),
      1,
    ],
    [page.getByText("Deuda").first(), 2],
    [page.getByRole("button", { name: /Registrar pago a/ }).first(), 3],
    [page.getByRole("button", { name: /^Editar/ }).first(), 4],
    [page.getByRole("button", { name: /Anular/ }).first(), 5],
  ]);
});

test("panel-producto-nuevo", async ({ browser }) => {
  const page = await panel(browser, "encargadoTienda", tienda, 1000);
  await ir(page, "/panel/productos/nuevo");
  await page.getByLabel("Código", { exact: true }).fill("EST-001");
  await page.getByLabel("Nombre").fill("Estuche rígido para audífonos");
  const cat = page.getByLabel("Categoría");
  await cat.selectOption({ index: 1 });
  await foto(page, "panel-producto-nuevo", [
    [page.getByLabel("Código", { exact: true }), 2],
    [page.getByLabel("Nombre"), 2],
    [cat, 2],
    [page.getByLabel("Unidad"), 2],
    [page.getByLabel("Stock mínimo"), 3],
    [page.getByLabel("Garantía (meses)"), 4],
    [page.getByLabel("Controla número de serie"), 5],
    [page.getByRole("button", { name: "Crear producto" }), 7],
  ]);
});

test("panel-foto-ampliada", async ({ browser }) => {
  const page = await panel(browser, "dueno");
  await ir(page, "/panel/productos");
  await page.getByRole("button", { name: "Ampliar foto de Cargador rápido 20 W" }).click();
  const dialogo = page.getByRole("alertdialog").or(page.getByRole("dialog")).first();
  await expect(dialogo).toBeVisible();
  await foto(page, "panel-foto-ampliada", [
    [dialogo.getByRole("img").first(), 1],
    [dialogo.getByRole("button", { name: "Cerrar" }), 2],
  ]);
});

test("panel-precios", async ({ browser }) => {
  const page = await panel(browser, "encargadoTienda", tienda, 1000);
  await ir(page, "/panel/precios");
  await page.getByLabel("Contado de Cable USB-C 1 m").fill("27");
  await page.getByLabel("Moneda de Celular Nova 128 GB").selectOption("USD");
  await foto(page, "panel-precios", [
    [page.getByRole("searchbox", { name: "Buscar" }), 1],
    [page.getByLabel("Sin sin precio").or(page.getByRole("checkbox", { name: "Sin precio" })), 1],
    [page.getByLabel("Moneda de Celular Nova 128 GB"), 2],
    [page.getByLabel("Contado de Cable USB-C 1 m"), 3],
    [page.getByLabel("Contado de Funda transparente"), 3],
    [page.getByRole("button", { name: "Guardar cambios" }), 4],
  ]);
});

test("panel-tipo-cambio", async ({ browser }) => {
  const page = await panel(browser, "encargadoTienda");
  await ir(page, "/panel/tipo-cambio");
  await page.getByLabel("Bs por 1 USD").fill("6,97");
  await foto(page, "panel-tipo-cambio", [
    [page.getByLabel("Bs por 1 USD"), 2],
    [page.getByRole("button", { name: "Registrar tipo de cambio" }), 3],
  ]);
});

test("panel-usuarios", async ({ browser }) => {
  const page = await panel(browser, "dueno", tienda, 1250);
  await ir(page, "/panel/usuarios");
  await page.locator("#existente-persona").selectOption({ label: "Empleado Lavandería" });
  const fila = page.getByRole("row", { name: /Multinegocio Demo/ });
  await fila.getByRole("button", { name: "Desactivar" }).click();
  const confirmar = page
    .getByRole("alertdialog")
    .getByRole("button", { name: /Desactivar|Confirmar/ });
  if (await confirmar.isVisible().catch(() => false)) await confirmar.click();
  try {
    await expect(fila.getByRole("button", { name: "Reactivar", exact: true })).toBeVisible();
    const vendedor = page.getByRole("row", { name: /Vendedor Tienda/ });
    await foto(page, "panel-usuarios", [
      [titulo(page, "Cuenta nueva"), 1],
      [page.getByRole("form", { name: "Cuenta nueva" }).getByLabel("Rol"), 2],
      [page.getByRole("table", { name: /Personal de/ }), 3],
      [vendedor.getByRole("button", { name: "Restablecer contraseña" }), 4],
      [vendedor.getByRole("button", { name: "Desactivar" }), 5],
      [titulo(page, "Agregar persona de otro negocio"), 6],
    ]);
  } finally {
    await fila.getByRole("button", { name: "Reactivar", exact: true }).click();
    await expect(fila.getByRole("button", { name: "Desactivar" })).toBeVisible();
  }
});

test("panel-negocio y panel-descuento", async ({ browser }) => {
  const page = await panel(browser, "dueno");
  await ir(page, "/panel/negocio");
  await page.getByLabel("NIT").fill("1234567");
  await page.getByLabel("Datos para la nota").fill("Calle Ejemplo 120. Teléfono 70000001");
  await foto(page, "panel-negocio", [
    [page.getByLabel("NIT"), 2],
    [page.getByLabel("Datos para la nota"), 3],
    [page.getByRole("button", { name: "Guardar datos" }), 4],
  ]);
  await ir(page, "/panel/descuento");
  await page.getByLabel("Tope (%)").fill("10");
  await foto(page, "panel-descuento", [
    [page.getByLabel("Tope (%)"), 2],
    [page.getByRole("button", { name: "Guardar tope" }), 3],
  ]);
});
