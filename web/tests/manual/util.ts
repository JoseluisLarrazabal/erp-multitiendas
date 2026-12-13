import { resolve } from "node:path";
import { expect, type Browser, type Locator, type Page } from "@playwright/test";
import { apiComo, ir, rutaAuth } from "../e2e/helpers";
import { tienda } from "../e2e/pos-helpers";
import { ubicaciones } from "../e2e/inventario-helpers";

// Capturas del manual de usuario (docs/manual/img). Nada de esto es una prueba: solo genera las PNG con datos del seed
// local y los que se crean aquí. Nunca contra producción. Correr tras `supabase db reset`: los clientes y reservas de
// una corrida anterior aparecerían repetidos. Los specs se corren en orden de nombre (workers: 1): los de más arriba
// dejan los datos que los tableros de más abajo muestran.
export const IMG = resolve(__dirname, "../../../docs/manual/img");

// Círculo numerado sobre la esquina superior izquierda de cada elemento (un poco hacia afuera). Se inyecta con
// position: fixed sobre todo (también sobre los diálogos, que son un div de z-50 en el body) y se quita tras la foto.
// Falla si el elemento no está a la vista: hay que hacer scroll antes, nunca dibujar fuera de cuadro.
// Tercer valor opcional: "der" pone el círculo sobre la esquina superior derecha, "izq" a la izquierda del elemento.
export type Marca = [Locator, number] | [Locator, number, "der" | "izq"];
export async function marcar(page: Page, marcas: Marca[]) {
  const puestas: { n: number; x: number; y: number }[] = [];
  const vista = page.viewportSize()!;
  for (const [loc, n, lado] of marcas) {
    const caja = await loc.boundingBox();
    if (!caja) throw new Error(`Marca ${n}: el elemento no está visible (${loc})`);
    if (
      caja.x + caja.width <= 0 ||
      caja.y + caja.height <= 0 ||
      caja.x >= vista.width ||
      caja.y >= vista.height
    )
      throw new Error(`Marca ${n}: el elemento está fuera de la ventana (${loc})`);
    // Un campo se señala por su etiqueta (el círculo no tapa su primera letra); un elemento con borde o fondo lleva el
    // círculo sobre su esquina; un texto suelto lo lleva a su izquierda.
    const ancla = await loc.evaluate((el) => {
      const campo =
        ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName) &&
        !["checkbox", "radio"].includes((el as HTMLInputElement).type);
      const etiqueta = campo ? (el as HTMLInputElement).labels?.[0] : undefined;
      const ref = etiqueta && etiqueta.getBoundingClientRect().width > 0 ? etiqueta : el;
      const r = ref.getBoundingClientRect();
      const s = getComputedStyle(ref);
      const conCaja =
        parseFloat(s.borderTopWidth) > 0 ||
        !/rgba\(\s*0,\s*0,\s*0,\s*0\)|transparent/.test(s.backgroundColor);
      return { x: r.x, y: r.y, conCaja };
    });
    const afuera = lado !== "der" && !ancla.conCaja ? 29 : 22; // texto suelto: el círculo queda fuera de la primera letra
    const pegado = ancla.x - afuera < 2;
    const x0 =
      lado === "der"
        ? caja.x + caja.width - 6
        : lado === "izq"
          ? caja.x - 30
          : pegado
            ? 2
            : ancla.x - afuera;
    const y0 =
      lado === "izq"
        ? caja.y + caja.height / 2 - 14
        : Math.max(2, ancla.y - (lado === "der" ? 20 : pegado ? 30 : ancla.conCaja ? 24 : 20));
    const libre = (x: number, y: number) =>
      x >= 2 &&
      y >= 2 &&
      x <= vista.width - 30 &&
      y <= vista.height - 30 &&
      !puestas.some((p) => Math.abs(p.x - x) < 30 && Math.abs(p.y - y) < 30);
    // Si dos círculos se pisan, el segundo se corre a un lado libre.
    const [x, y] = (
      [
        [0, 0],
        [-30, 0],
        [0, -30],
        [-30, -30],
        [30, 0],
        [0, 30],
      ] as const
    )
      .map(([dx, dy]) => [x0 + dx, y0 + dy] as const)
      .find(([cx, cy]) => libre(cx, cy)) ?? [x0, y0];
    puestas.push({ n, x, y });
  }
  await page.evaluate((lista) => {
    const capa = document.createElement("div");
    capa.id = "marcas-manual";
    capa.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none";
    for (const { n, x, y } of lista) {
      const c = document.createElement("div");
      c.textContent = String(n);
      c.style.cssText =
        `position:fixed;left:${x}px;top:${y}px;width:28px;height:28px;border-radius:50%;` +
        "background:#b91c1c;color:#fff;font:700 15px/24px system-ui,sans-serif;text-align:center;" +
        "border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.45);box-sizing:border-box;pointer-events:none";
      capa.appendChild(c);
    }
    document.body.appendChild(capa);
  }, puestas);
}
const desmarcar = (page: Page) =>
  page.evaluate(() => document.getElementById("marcas-manual")?.remove());

// Espera, marca, saca la captura (siempre la ventana, nunca fullPage) y quita las marcas.
export async function foto(page: Page, nombre: string, marcas: Marca[] = []) {
  await page.waitForTimeout(500); // deja terminar transiciones y que se oculte algún aviso
  await expect(page.locator(".animate-pulse")).toHaveCount(0); // ningún esqueleto de carga
  await marcar(page, marcas);
  await page.screenshot({ path: `${IMG}/${nombre}.png`, fullPage: false });
  await desmarcar(page);
}

// El dólar paralelo no debe salir a internet ni mostrar error de red.
export const simularDolar = (page: Page) =>
  page.route("**/api/dolar-paralelo", (r) =>
    r.fulfill({
      status: 200,
      json: { disponible: true, valor: 9.5, leidoEn: new Date().toISOString() },
    }),
  );

export const buscarProducto = (page: Page) =>
  page.getByRole("searchbox", { name: "Buscar producto" });
export async function agregar(page: Page, codigo: string, veces = 1) {
  for (let i = 0; i < veces; i++) {
    await buscarProducto(page).fill(codigo);
    await page.keyboard.press("Enter");
    await expect(buscarProducto(page)).toHaveValue("");
  }
}
export const abrirCobro = (page: Page) =>
  page
    .getByRole("button", { name: /^Cobrar/ })
    .first()
    .click();
export async function elegirCliente(page: Page, nombre: string, ambito = page.locator("body")) {
  await ambito.getByRole("button", { name: "Elegir" }).click();
  await ambito.getByRole("textbox", { name: "Buscar cliente" }).fill(nombre);
  await ambito
    .getByRole("button", { name: new RegExp(nombre) })
    .first()
    .click();
}
export async function crearCliente(
  nombre: string,
  extra: Record<string, string> = {},
  cuenta: "dueno" | "encargadoLavanderia" = "dueno",
  negocio = tienda,
) {
  const c = await apiComo(cuenta, "rpc/guardar_cliente", {
    metodo: "POST",
    cuerpo: { p_negocio_id: negocio, p_datos: { nombre, ...extra } },
  });
  if (c.status === 400 && JSON.stringify(c.json).includes("ERP_CLIENTE_DUPLICADO")) {
    // Repetición sin `supabase db reset`: se reusa el cliente que ya existe.
    const f = await apiComo(
      cuenta,
      `clientes?select=id&negocio_id=eq.${negocio}&nombre=eq.${encodeURIComponent(nombre)}`,
    );
    return (f.json as { id: string }[])[0]!.id;
  }
  expect(c.status, JSON.stringify(c.json)).toBeLessThan(300);
  return c.json as string;
}

// --- Fotos de producto: dibujos simples generados en la corrida (nada bajado de internet ni del cliente) ----------
const DIBUJOS: Record<string, string> = {
  audifonos: `<path d="M150 360 V300 a150 150 0 0 1 300 0 V360" fill="none" stroke="#1f2937" stroke-width="30" stroke-linecap="round"/>
    <rect x="110" y="340" width="90" height="150" rx="40" fill="#111827"/><rect x="400" y="340" width="90" height="150" rx="40" fill="#111827"/>
    <rect x="125" y="370" width="60" height="90" rx="28" fill="#2563eb"/><rect x="415" y="370" width="60" height="90" rx="28" fill="#2563eb"/>`,
  cargador: `<rect x="190" y="150" width="220" height="250" rx="34" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
    <rect x="240" y="95" width="26" height="70" rx="6" fill="#94a3b8"/><rect x="334" y="95" width="26" height="70" rx="6" fill="#94a3b8"/>
    <rect x="265" y="400" width="70" height="30" fill="#e2e8f0"/><path d="M300 430 C300 500 420 480 420 540" fill="none" stroke="#0f172a" stroke-width="16" stroke-linecap="round"/>
    <rect x="260" y="230" width="80" height="90" rx="14" fill="#e2e8f0"/><circle cx="300" cy="275" r="16" fill="#22c55e"/>`,
  celular: `<rect x="195" y="70" width="210" height="460" rx="38" fill="#0f172a"/><rect x="210" y="95" width="180" height="410" rx="20" fill="#38bdf8"/>
    <circle cx="300" cy="115" r="8" fill="#0f172a"/><rect x="225" y="150" width="150" height="70" rx="12" fill="#e0f2fe"/>
    <rect x="225" y="240" width="70" height="70" rx="14" fill="#facc15"/><rect x="305" y="240" width="70" height="70" rx="14" fill="#fb7185"/><rect x="225" y="325" width="150" height="40" rx="12" fill="#f0f9ff"/>`,
  parlante: `<rect x="170" y="150" width="260" height="320" rx="60" fill="#1e293b"/><circle cx="300" cy="260" r="80" fill="#0f172a" stroke="#64748b" stroke-width="8"/>
    <circle cx="300" cy="260" r="34" fill="#475569"/><circle cx="300" cy="400" r="40" fill="#0f172a" stroke="#64748b" stroke-width="6"/><circle cx="300" cy="400" r="14" fill="#475569"/>
    <rect x="270" y="170" width="60" height="10" rx="5" fill="#f97316"/>`,
  reloj: `<rect x="250" y="60" width="100" height="160" rx="20" fill="#475569"/><rect x="250" y="380" width="100" height="160" rx="20" fill="#475569"/>
    <rect x="195" y="190" width="210" height="220" rx="52" fill="#111827"/><rect x="212" y="207" width="176" height="186" rx="40" fill="#0b1220"/>
    <circle cx="300" cy="300" r="62" fill="none" stroke="#22c55e" stroke-width="12" stroke-dasharray="260 400"/><path d="M300 300 V260 M300 300 L330 318" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/>`,
  bateria: `<rect x="130" y="210" width="340" height="190" rx="30" fill="#334155"/><rect x="470" y="268" width="26" height="74" rx="8" fill="#334155"/>
    <rect x="156" y="236" width="288" height="138" rx="18" fill="#0f172a"/><rect x="172" y="252" width="60" height="106" rx="10" fill="#22c55e"/>
    <rect x="240" y="252" width="60" height="106" rx="10" fill="#22c55e"/><rect x="308" y="252" width="60" height="106" rx="10" fill="#22c55e"/><rect x="376" y="252" width="52" height="106" rx="10" fill="#475569"/>`,
  tablet: `<rect x="110" y="140" width="380" height="320" rx="34" fill="#0f172a"/><rect x="128" y="158" width="344" height="284" rx="16" fill="#fde68a"/>
    <circle cx="230" cy="260" r="46" fill="#f97316"/><rect x="300" y="230" width="140" height="22" rx="8" fill="#fb923c"/><rect x="300" y="268" width="110" height="22" rx="8" fill="#fdba74"/>
    <rect x="160" y="340" width="280" height="60" rx="14" fill="#fcd34d"/>`,
  funda: `<rect x="190" y="70" width="220" height="460" rx="44" fill="#7c3aed"/><rect x="215" y="95" width="170" height="410" rx="26" fill="#a78bfa"/>
    <rect x="230" y="110" width="70" height="70" rx="18" fill="#4c1d95"/><circle cx="251" cy="131" r="12" fill="#1e1b4b"/><circle cx="279" cy="159" r="12" fill="#1e1b4b"/><circle cx="300" cy="360" r="40" fill="#c4b5fd"/>`,
  cable: `<path d="M120 460 C120 300 260 420 300 300 C340 180 480 300 480 140" fill="none" stroke="#e5e7eb" stroke-width="22" stroke-linecap="round"/>
    <rect x="80" y="450" width="80" height="70" rx="14" fill="#111827"/><rect x="440" y="80" width="80" height="70" rx="14" fill="#111827"/><rect x="100" y="520" width="40" height="22" fill="#9ca3af"/><rect x="460" y="60" width="40" height="22" fill="#9ca3af"/>`,
  carne: `<path d="M150 330 C130 230 230 140 340 150 C470 160 500 270 450 360 C400 450 190 450 150 330 Z" fill="#b91c1c"/>
    <path d="M200 320 C190 260 260 200 330 205 C420 210 440 280 405 345 C370 410 230 400 200 320 Z" fill="#ef4444"/><circle cx="330" cy="290" r="40" fill="#fecaca"/>`,
};
export type Dibujo = keyof typeof DIBUJOS;
const colores: Record<string, [string, string]> = { carne: ["#fef3c7", "#fde68a"] };
const memoria = new Map<string, Buffer>();
export async function pngDeProducto(browser: Browser, tipo: Dibujo) {
  const hecho = memoria.get(tipo);
  if (hecho) return hecho;
  const pagina = await browser.newPage({ viewport: { width: 600, height: 600 } });
  const [a, b] = colores[tipo] ?? ["#f1f5f9", "#dbeafe"];
  await pagina.setContent(
    `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <rect width="600" height="600" fill="url(#f)"/><ellipse cx="300" cy="548" rx="190" ry="16" fill="#0f172a" opacity=".12"/>${DIBUJOS[tipo]}</svg></body>`,
  );
  const png = await pagina.screenshot({ type: "png" });
  await pagina.close();
  memoria.set(tipo, png);
  return png;
}

export type ProductoManual = { id: string; codigo: string; nombre: string; barras: string };
let seq = 0;
// Producto con nombre creíble, foto dibujada, precios y stock en la tienda. Alta por la pantalla del dueño (como lo haría
// él, con foto); precios y stock por RPC. `codigo` corto y legible.
export async function crearProductoManual(
  browser: Browser,
  o: {
    nombre: string;
    codigo: string;
    dibujo?: Dibujo;
    contado: number;
    minimo?: number;
    credito?: number;
    stock?: number;
    costo?: number;
    unidad?: "unidad" | "kg";
    negocio?: string;
  },
): Promise<ProductoManual> {
  seq += 1;
  const barras = `77${String(Date.now()).slice(-8)}${String(seq).padStart(3, "0")}`;
  const ctx = await browser.newContext({
    storageState: rutaAuth("dueno"),
    baseURL: "http://localhost:3000",
  });
  await ctx.addCookies([
    { name: "negocio_activo", value: o.negocio ?? tienda, domain: "localhost", path: "/" },
  ]);
  const p = await ctx.newPage();
  await ir(p, "/panel/productos/nuevo");
  await p.getByLabel("Código", { exact: true }).fill(o.codigo);
  await p.getByLabel("Código de barras").fill(barras);
  await p.getByLabel("Nombre").fill(o.nombre);
  if (o.unidad === "kg") await p.getByLabel("Unidad").selectOption("kg");
  if (o.dibujo)
    await p.locator("#producto-foto").setInputFiles({
      name: "foto.png",
      mimeType: "image/png",
      buffer: await pngDeProducto(browser, o.dibujo),
    });
  await p.getByRole("button", { name: "Crear producto" }).click();
  await p.waitForURL(/\/panel\/productos\/[0-9a-f-]{36}$/);
  if (o.dibujo) await expect(p.getByRole("img", { name: `Foto de ${o.nombre}` })).toBeVisible();
  const id = p.url().split("/").pop()!;
  await ctx.close();
  const negocio = o.negocio ?? tienda;
  const ok = (r: { status: number; json: unknown }) =>
    expect(r.status, JSON.stringify(r.json)).toBeLessThan(300);
  ok(
    await apiComo("dueno", "rpc/guardar_precios", {
      metodo: "POST",
      cuerpo: {
        p_negocio_id: negocio,
        p_items: [
          {
            producto_id: id,
            moneda: "BOB",
            precios: {
              contado: o.contado,
              minimo: o.minimo ?? o.contado,
              ...(o.credito ? { credito: o.credito } : {}),
            },
          },
        ],
      },
    }),
  );
  if (o.stock) {
    const u = await ubicaciones();
    ok(
      await apiComo("dueno", "rpc/registrar_entrada", {
        metodo: "POST",
        cuerpo: {
          p_operacion_id: crypto.randomUUID(),
          p_negocio_id: negocio,
          p_producto_id: id,
          p_ubicacion_id: u.tienda,
          p_cantidad: o.stock,
          p_costo_unitario: o.costo ?? null,
          p_motivo: null,
        },
      }),
    );
  }
  return { id, codigo: o.codigo, nombre: o.nombre, barras };
}
