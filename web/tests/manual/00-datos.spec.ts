import { expect, test } from "@playwright/test";
import { apiComo, equipoPropio, ir, NEGOCIOS, rutaAuth } from "../e2e/helpers";
import { ubicaciones } from "../e2e/inventario-helpers";
import { tienda } from "../e2e/pos-helpers";
import { crearProductoManual, pngDeProducto, type Dibujo } from "./util";

// Datos comunes de todas las capturas: el seed trae nombres como "Celular Demo A" que no deben verse en un manual,
// así que se renombran aquí (misma fila, mismos precios y stock) y se les pone una foto dibujada.
test.use({ storageState: rutaAuth("dueno") });

type Fila = Record<string, unknown> & { id: string };
async function renombrar(negocio: string, codigo: string, nombre: string, marca: string | null) {
  const r = await apiComo(
    "dueno",
    `productos?select=*&negocio_id=eq.${negocio}&codigo=eq.${codigo}`,
  );
  const p = (r.json as Fila[])[0]!;
  const g = await apiComo("dueno", "rpc/guardar_producto", {
    metodo: "POST",
    cuerpo: {
      p_negocio_id: negocio,
      p_datos: {
        id: p.id,
        codigo,
        codigo_barras: p.codigo_barras,
        nombre,
        marca,
        modelo: p.modelo,
        categoria_id: p.categoria_id,
        tipo: p.tipo,
        unidad: p.unidad,
        controla_serie: p.controla_serie,
        garantia_meses: p.garantia_meses,
        stock_minimo: p.stock_minimo,
        peso_paquete_kg: p.peso_paquete_kg,
      },
    },
  });
  expect(g.status, JSON.stringify(g.json)).toBeLessThan(300);
  return p.id;
}

test("catálogo con nombres creíbles y fotos", async ({ browser }) => {
  test.setTimeout(240_000);
  const seeds: [string, string, Dibujo][] = [
    ["CEL-001", "Celular Nova 128 GB", "celular"],
    ["CEL-002", "Celular Nova Plus 256 GB", "celular"],
    ["ACC-001", "Funda transparente", "funda"],
    ["ACC-002", "Cargador rápido 20 W", "cargador"],
    ["ACC-003", "Cable USB-C 1 m", "cable"],
    ["ACC-004", "Audífonos con micrófono", "audifonos"],
  ];
  const ctx = await browser.newContext({
    storageState: rutaAuth("dueno"),
    baseURL: "http://localhost:3000",
  });
  await ctx.addCookies([{ name: "negocio_activo", value: tienda, domain: "localhost", path: "/" }]);
  const p = await ctx.newPage();
  for (const [codigo, nombre, dibujo] of seeds) {
    const id = await renombrar(tienda, codigo, nombre, codigo.startsWith("CEL") ? "Nova" : "Orion");
    await ir(p, `/panel/productos/${id}`);
    await p.locator("#producto-foto").setInputFiles({
      name: "foto.png",
      mimeType: "image/png",
      buffer: await pngDeProducto(browser, dibujo),
    });
    await p.getByRole("button", { name: "Guardar cambios" }).click();
    await expect
      .poll(
        async () =>
          (
            (await apiComo("dueno", `productos?select=foto_path&id=eq.${id}`)).json as {
              foto_path: string | null;
            }[]
          )[0]?.foto_path,
      )
      .toBeTruthy();
  }
  await ctx.close();

  // Productos nuevos de la tienda (todos con foto, salvo la cámara, que sirve para el buscador con un resultado sin foto).
  const nuevos = [
    {
      nombre: "Audífonos inalámbricos",
      codigo: "AUD-001",
      dibujo: "audifonos",
      contado: 120,
      minimo: 110,
      stock: 14,
      costo: 70,
    },
    {
      nombre: "Parlante portátil",
      codigo: "PAR-001",
      dibujo: "parlante",
      contado: 200,
      minimo: 180,
      stock: 6,
      costo: 120,
    },
    {
      nombre: "Reloj deportivo",
      codigo: "REL-001",
      dibujo: "reloj",
      contado: 90,
      minimo: 80,
      stock: 8,
      costo: 50,
    },
    {
      nombre: "Batería externa",
      codigo: "BAT-001",
      dibujo: "bateria",
      contado: 40,
      minimo: 35,
      stock: 12,
      costo: 22.5,
    },
    {
      nombre: "Tablet infantil",
      codigo: "TAB-001",
      dibujo: "tablet",
      contado: 50,
      minimo: 45,
      credito: 60,
      stock: 20,
      costo: 30,
    },
    { nombre: "Cámara web HD", codigo: "CAM-001", contado: 110, minimo: 100, stock: 7, costo: 65 },
  ] as const;
  for (const n of nuevos)
    await crearProductoManual(browser, {
      ...n,
      dibujo: "dibujo" in n ? (n.dibujo as Dibujo) : undefined,
    });

  const u = await ubicaciones();

  // Clientes del seed con nombre de persona.
  for (const [id, nombre, negocio] of [
    ["f0000000-0000-0000-0000-000000000001", "María Quispe", NEGOCIOS.tienda.id],
    ["f0000000-0000-0000-0000-000000000002", "Julia Mamani", NEGOCIOS.lavanderia.id],
  ] as const) {
    const c = await apiComo("dueno", `clientes?select=ci_nit,telefono,direccion&id=eq.${id}`);
    const fila = (c.json as Record<string, string>[])[0]!;
    const g = await apiComo("dueno", "rpc/guardar_cliente", {
      metodo: "POST",
      cuerpo: {
        p_negocio_id: negocio,
        p_datos: {
          id,
          nombre,
          ci_nit: fila.ci_nit,
          telefono: fila.telefono,
          direccion: fila.direccion,
        },
      },
    });
    expect(g.status, JSON.stringify(g.json)).toBeLessThan(300);
  }

  // Frial con cortes de carne en lugar de "Corte Demo A".
  const FRIAL = NEGOCIOS.frial.id;
  await renombrar(FRIAL, "COR-001", "Lomo de res", null);
  await renombrar(FRIAL, "COR-002", "Costilla de cerdo", null);
  await renombrar(FRIAL, "COR-003", "Paquete de pollo 1 kg", null);

  // Una segunda caja en la tienda (el selector de equipo exige dos) y el tope de descuento que el encargado necesita.
  await equipoPropio(tienda, u.tienda, "C2", "Caja 2");
  const tope = await apiComo("dueno", "rpc/fijar_tope_descuento", {
    metodo: "POST",
    cuerpo: { p_negocio_id: tienda, p_tope: 10 },
  });
  expect(tope.status, JSON.stringify(tope.json)).toBeLessThan(300);
});
