import { expect, test, type Page } from "@playwright/test";
import { apiComo, equipoPropio, ir, rutaAuth } from "./helpers";
import { corrida, tienda, ubicaciones } from "./inventario-helpers";
import { cerrarCaja, crearProductoConPrecio, fijarEquipo } from "./pos-helpers";

// RF-CAT-13: filtrar por las características escritas en el nombre, y búsqueda por palabras sueltas.
// Sufijo sin cifras: ni se lee como medida ni coincide con "32".
const sufijo = `fc${corrida.replace(/\d/g, (d) => "ghijklmnop"[Number(d)]!)}`.toLowerCase();

test.describe("dueño: Productos e Inventario", () => {
  test.use({ storageState: rutaAuth("dueno") });
  const televisores = `Televisores ${sufijo}`;
  const ollas = `Ollas ${sufijo}`;
  let idTelevisores = "";

  async function categoria(nombre: string) {
    const r = await apiComo("dueno", "rpc/guardar_categoria", {
      metodo: "POST",
      cuerpo: { p_negocio_id: tienda, p_id: null, p_nombre: nombre },
    });
    expect(r.status).toBeLessThan(300);
    return r.json as string;
  }

  test.beforeAll(async () => {
    idTelevisores = await categoria(televisores);
    const idOllas = await categoria(ollas);
    const productos = [
      [`tv 32' smart ${sufijo}`, "Sharp", idTelevisores],
      [`tv 32¨ uhd ${sufijo}`, "Sony", idTelevisores],
      [`tv 43" smart ${sufijo}`, "Sharp", idTelevisores],
      [`olla 5 litros ${sufijo}`, "Umco", idOllas],
      [`olla 7,5 lts ${sufijo}`, "Umco", idOllas],
    ] as const;
    for (const [i, [nombre, marca, categoria_id]] of productos.entries()) {
      const r = await apiComo("dueno", "rpc/guardar_producto", {
        metodo: "POST",
        cuerpo: {
          p_negocio_id: tienda,
          p_datos: {
            codigo: `${sufijo}-${i}`,
            nombre,
            marca,
            categoria_id,
            tipo: "producto",
            unidad: "unidad",
          },
        },
      });
      expect(r.status, JSON.stringify(r.json)).toBeLessThan(300);
    }
  });

  const buscar = (page: Page) => page.getByRole("button", { name: "Buscar" }).click();

  for (const pantalla of [
    { ruta: "/panel/productos", lista: "Productos" },
    { ruta: "/panel/inventario", lista: "Stock por producto" },
  ]) {
    test(`${pantalla.lista}: categoría, luego pulgadas; al cambiar de categoría se descarta`, async ({
      page,
    }) => {
      const filas = page.getByRole("list", { name: pantalla.lista }).getByRole("listitem");
      await ir(page, pantalla.ruta);
      await expect(page.getByText("Elige una categoría y pulsa Buscar")).toBeVisible();
      await expect(page.getByLabel("Pulgadas")).toHaveCount(0);

      await page.getByLabel("Categoría").selectOption({ label: televisores });
      await buscar(page);
      await expect(filas).toHaveCount(3);
      await expect(page.getByLabel("Pulgadas").locator("option")).toHaveText([
        "Cualquiera",
        '32"',
        '43"',
      ]);

      await page.getByLabel("Pulgadas").selectOption({ label: '32"' });
      await buscar(page);
      await expect(page).toHaveURL(/pulgadas=32/);
      await expect(filas).toHaveCount(2);
      await expect(page.getByRole("list", { name: pantalla.lista })).not.toContainText('43"');
      await expect(page.getByLabel("Pulgadas")).toHaveValue("32");

      // La URL sigue pidiendo 32", pero en Ollas no existe: no filtra.
      await page.getByLabel("Categoría").selectOption({ label: ollas });
      await buscar(page);
      await expect(filas).toHaveCount(2);
      await expect(page.getByLabel("Pulgadas")).toHaveCount(0);
      await expect(page.getByLabel("Litros").locator("option")).toHaveText([
        "Cualquiera",
        "5 L",
        "7,5 L",
      ]);
      await page.getByRole("link", { name: "Quitar filtros" }).click();
      await expect(page).toHaveURL(new RegExp(`${pantalla.ruta}$`));
    });

    test(`${pantalla.lista}: marca y medida por palabras, en cualquier orden`, async ({ page }) => {
      const filas = page.getByRole("list", { name: pantalla.lista }).getByRole("listitem");
      await ir(page, `${pantalla.ruta}?q=${encodeURIComponent(`32 sharp ${sufijo}`)}`);
      await expect(filas).toHaveCount(1);
      await expect(filas).toContainText(`tv 32' smart ${sufijo}`);
    });
  }

  test("una característica de la URL sin categoría se ignora", async ({ page }) => {
    await ir(page, `/panel/productos?q=${sufijo}&pulgadas=32`);
    await expect(page.getByRole("list", { name: "Productos" }).getByRole("listitem")).toHaveCount(
      5,
    );
    await ir(page, `/panel/productos?categoria=${idTelevisores}&pulgadas=43`);
    await expect(page.getByRole("list", { name: "Productos" }).getByRole("listitem")).toHaveCount(
      1,
    );
  });

  test("el selector de producto busca por palabras sueltas", async ({ page }) => {
    await ir(page, "/panel/inventario/salida");
    await page.getByRole("combobox", { name: "Producto" }).fill(`${sufijo} 32 sharp`);
    const opciones = page.getByRole("listbox").getByRole("option");
    await expect(opciones).toHaveCount(1);
    await expect(opciones).toContainText(`tv 32' smart ${sufijo}`);
  });
});

// El catálogo guardado en IndexedDB: cuándo se bajó y si trae las características del producto `nombre`.
const guardado = (page: Page, nombre: string) =>
  page.evaluate(
    (nombre) =>
      new Promise<{ desde: number; conCaracteristicas: boolean }>((ok) => {
        const req = indexedDB.open("erp-pos");
        req.onsuccess = () => {
          const db = req.result;
          const todo = db.transaction("datos").objectStore("datos").getAll();
          todo.onsuccess = () => {
            db.close();
            type Fila = {
              valor?: {
                guardadoEn?: number;
                catalogo?: { productos: { id: string; nombre: string }[] };
                caracteristicas?: [string, unknown][];
              };
            };
            for (const { valor } of todo.result as Fila[]) {
              const id = valor?.catalogo?.productos.find((p) => p.nombre === nombre)?.id;
              if (id)
                return ok({
                  desde: valor!.guardadoEn ?? 0,
                  conCaracteristicas: !!valor!.caracteristicas?.some(([p]) => p === id),
                });
            }
            ok({ desde: 0, conCaracteristicas: false });
          };
        };
      }),
    nombre,
  );

test.describe("vendedor: botones de características en el POS", () => {
  test.use({ storageState: rutaAuth("vendedor") });
  // Caja propia: C1 la usan las pruebas de venta, que corren a la vez.
  let equipoId = "";
  test.beforeEach(async ({ page }) => {
    const u = await ubicaciones();
    equipoId = (await equipoPropio(tienda, u.tienda, "F7", "Caja de filtros")).id;
    await cerrarCaja(equipoId);
    await fijarEquipo(page, equipoId);
  });
  test.afterEach(async () => {
    await cerrarCaja(equipoId);
  });

  test("Enter no agrega un código exacto que el filtro dejó fuera", async ({ page }) => {
    const pos = `${sufijo}cod`;
    // Código corto igual a una medida. Es fijo: en una base ya usada se reutiliza.
    const previo = await apiComo(
      "dueno",
      `productos?select=nombre&negocio_id=eq.${tienda}&codigo=eq.32`,
    );
    const corto =
      (previo.json as { nombre: string }[])[0] ??
      (await crearProductoConPrecio({
        contado: 9,
        codigo: "32",
        nombre: "Soporte de código corto",
      }));
    await crearProductoConPrecio({ contado: 10, nombre: `tv 32' ${pos}` });
    for (const modelo of ["m32a", "m32b"])
      await crearProductoConPrecio({ contado: 11, nombre: `tv 43" ${modelo} ${pos}` });

    await page.goto("/pos");
    await page.getByLabel("Efectivo inicial (Bs)").fill("0");
    await page.getByRole("button", { name: "Abrir caja" }).click();
    await expect(page.getByText(/productos en el catálogo/)).toBeVisible();
    const campo = page.getByRole("searchbox", { name: "Buscar producto" });
    const filas = page.getByRole("list", { name: "Resultados" }).getByRole("listitem");
    const carrito = page.getByRole("list", { name: "Carrito" }).getByRole("listitem");

    await campo.fill("32");
    await expect(filas.first()).toContainText(corto.nombre);
    await page
      .getByRole("group", { name: "Filtrar por pulgadas" })
      .getByRole("button", { name: /^43"/ })
      .click();
    await expect(filas.filter({ hasText: corto.nombre })).toHaveCount(0);
    await campo.press("Enter");
    await expect(page.getByText("Hay varios resultados: elige uno.")).toBeVisible();
    await expect(carrito).toHaveCount(0);
  });

  test("filtran, se quitan, Enter agrega y siguen sin conexión", async ({ page, context }) => {
    const pos = `${sufijo}pos`;
    const a = await crearProductoConPrecio({ contado: 10, nombre: `tv 32' smart ${pos}` });
    await crearProductoConPrecio({ contado: 11, nombre: `tv 32" uhd ${pos}` });
    const c = await crearProductoConPrecio({ contado: 12, nombre: `tv 43" smart ${pos}` });

    await page.goto("/pos");
    await page.getByLabel("Efectivo inicial (Bs)").fill("0");
    await page.getByRole("button", { name: "Abrir caja" }).click();
    await expect(page.getByText(/productos en el catálogo/)).toBeVisible();

    const campo = page.getByRole("searchbox", { name: "Buscar producto" });
    const filas = page.getByRole("list", { name: "Resultados" }).getByRole("listitem");
    const grupo = page.getByRole("group", { name: "Filtrar por pulgadas" });
    const de32 = grupo.getByRole("button", { name: /^32"/ });
    const de43 = grupo.getByRole("button", { name: /^43"/ });
    const carrito = page.getByRole("list", { name: "Carrito" }).getByRole("listitem");

    await campo.fill(pos);
    await expect(filas).toHaveCount(3);
    await expect(de32).toHaveText('32" (2)');
    await expect(de43).toHaveText('43" (1)');
    expect((await de32.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    await de32.click();
    await expect(filas).toHaveCount(2);
    await expect(de32).toHaveAttribute("aria-pressed", "true");
    await expect(de43).toHaveText('43" (1)');
    // El ratón no se lleva el foco: el lector sigue escribiendo en la búsqueda.
    await expect(campo).toBeFocused();
    await campo.pressSequentially(" smart");
    await expect(filas).toHaveCount(1);
    await expect(de32).toHaveAttribute("aria-pressed", "true");
    await de32.click();
    await expect(filas).toHaveCount(2);

    // Enter agrega el único resultado filtrado; al vaciarse la búsqueda se van los botones.
    await de43.click();
    await expect(filas).toHaveCount(1);
    await campo.press("Enter");
    await expect(carrito).toHaveCount(1);
    await expect(carrito).toContainText(c.nombre);
    await expect(grupo).toHaveCount(0);

    // El lector con un filtro que no le corresponde: el código de barras completo se agrega igual.
    await campo.fill(pos);
    await expect(de43).toHaveAttribute("aria-pressed", "false");
    await de43.click();
    await campo.fill(a.barras);
    await campo.press("Enter");
    await expect(carrito).toHaveCount(2);

    // Sin conexión: el catálogo guardado trae las características.
    await expect.poll(async () => (await guardado(page, c.nombre)).conCaracteristicas).toBe(true);
    await expect
      .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
      .toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText(/Sin conexión\. Catálogo de/)).toBeVisible();
    await campo.fill(pos);
    await expect(de32).toHaveText('32" (2)');
    await de43.click();
    await expect(filas).toHaveCount(1);
    await context.setOffline(false);

    // Con red pero sin poder leer marcas ni características: lo guardado no se borra.
    await context.route(/\/rest\/v1\/productos\?/, (r) =>
      r.fulfill({ status: 400, contentType: "application/json", body: "{}" }),
    );
    const antes = Date.now();
    await page.reload();
    await expect(page.getByText(/productos en el catálogo/)).toBeVisible();
    await expect.poll(async () => (await guardado(page, c.nombre)).desde).toBeGreaterThan(antes);
    expect((await guardado(page, c.nombre)).conCaracteristicas).toBe(true);
    await campo.fill(pos);
    await expect(de32).toHaveText('32" (2)');
  });
});
