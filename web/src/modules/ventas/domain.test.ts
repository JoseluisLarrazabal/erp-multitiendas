import { describe, expect, it } from "vitest";
import {
  brutoLinea,
  buscar,
  calcularCobro,
  calcularTotales,
  crearIndice,
  descontarStock,
  descuentoDesdePorcentaje,
  repartirDescuento,
  formatearCantidad,
  formatearNumero,
  motivoNoVendible,
  secuenciaAgotada,
  siguienteSecuencia,
  parsearCantidad,
  parsearMonto,
  pisoUnitario,
  candidatosExactos,
  coincidencias,
  filtrarPorCaracteristicas,
  gruposDeCaracteristicas,
  seleccionVigente,
  type ProductoPos,
} from "./domain";

const linea = (cantidadMilesimas: number, precio: number, descuento = 0, piso = precio) => ({
  cantidadMilesimas,
  precio,
  descuento,
  pisoUnitario: piso,
});

describe("brutoLinea", () => {
  it("redondea .005 hacia arriba como round() de Postgres", () => {
    expect(brutoLinea(500, 1)).toBe(1); // 0,5 x 0,01 = 0,005 -> 0,01
    expect(brutoLinea(1500, 1)).toBe(2); // 0,015 -> 0,02
    expect(brutoLinea(499, 1)).toBe(0);
  });
  it("kg con 3 decimales", () => {
    expect(brutoLinea(1255, 1000)).toBe(1255); // 1,255 kg x 10,00
    expect(brutoLinea(333, 333)).toBe(111); // 0,333 x 3,33 = 1,10889
    expect(brutoLinea(2345, 4567)).toBe(10710); // 2,345 x 45,67 = 107,09615
  });
});

describe("calcularTotales", () => {
  it("total = suma de líneas - descuento de la venta", () => {
    const t = calcularTotales([linea(2000, 1050), linea(1000, 333, 100)], 50, 0);
    expect(t.subtotal).toBe(2100 + 333);
    expect(t.sumaLineas).toBe(2100 + 333 - 100);
    expect(t.total).toBe(2100 + 333 - 100 - 50);
    expect(t.pideDescuento).toBe(true);
  });
  it("sin descuento ni precio bajo piso no pide permiso", () => {
    const t = calcularTotales([linea(1000, 4000, 0, 3200)], 0, 0);
    expect(t.pideDescuento).toBe(false);
    expect(t.excedeTope).toBe(false);
  });
  it("precio bajo el piso cuenta como descuento y como base del tope", () => {
    // piso 100,00 y se vende a 90,00: brecha 10,00 sobre base 100,00 = 10 %.
    const bajo = calcularTotales([linea(1000, 9000, 0, 10000)], 0, 10);
    expect(bajo.pideDescuento).toBe(true);
    expect(bajo.descuentoTotal).toBe(1000);
    expect(bajo.base).toBe(10000);
    expect(bajo.excedeTope).toBe(false);
    expect(calcularTotales([linea(1000, 9000, 0, 10000)], 0, 9.99).excedeTope).toBe(true);
  });
  it("con tope 0 cualquier descuento lo excede", () => {
    expect(calcularTotales([linea(1000, 1000, 1)], 0, 0).excedeTope).toBe(true);
    expect(calcularTotales([linea(1000, 1000)], 0, 0).excedeTope).toBe(false);
  });
});

describe("pisoUnitario", () => {
  it("es el menor entre mínimo y lista; sin mínimo, la lista", () => {
    expect(pisoUnitario(8000, 10000)).toBe(8000);
    expect(pisoUnitario(12000, 10000)).toBe(10000);
    expect(pisoUnitario(null, 10000)).toBe(10000);
  });
});

describe("entradas de usuario", () => {
  it("parsearMonto acepta coma o punto y hasta 2 decimales", () => {
    expect(parsearMonto("12")).toBe(1200);
    expect(parsearMonto("12,5")).toBe(1250);
    expect(parsearMonto("12.05")).toBe(1205);
    expect(parsearMonto("12.505")).toBeNull();
    expect(parsearMonto("")).toBeNull();
    expect(parsearMonto("-1")).toBeNull();
  });
  it("cantidad entera en unidad, 3 decimales en kg", () => {
    expect(parsearCantidad("3", "unidad")).toBe(3000);
    expect(parsearCantidad("1,5", "unidad")).toBeNull();
    expect(parsearCantidad("1,255", "kg")).toBe(1255);
    expect(parsearCantidad("1,2555", "kg")).toBeNull();
    expect(parsearCantidad("0", "kg")).toBeNull();
    expect(formatearCantidad(1255)).toBe("1,255");
    expect(formatearCantidad(2000)).toBe("2");
    expect(formatearCantidad(-1500)).toBe("-1,5");
    expect(formatearCantidad(-500)).toBe("-0,5");
    expect(formatearCantidad(-3000)).toBe("-3");
    expect(formatearCantidad(0)).toBe("0");
  });
});

describe("calcularCobro", () => {
  it("efectivo con vuelto", () => {
    expect(calcularCobro(8000, 0, 10000, false)).toEqual({
      ok: true,
      efectivo: 8000,
      qr: 0,
      vuelto: 2000,
    });
  });
  it("mixto: el efectivo aplicado es el saldo tras el QR", () => {
    expect(calcularCobro(8000, 3000, 5000, true)).toEqual({
      ok: true,
      efectivo: 5000,
      qr: 3000,
      vuelto: 0,
    });
  });
  it("QR sin confirmar, QR mayor al total o efectivo corto no cobran", () => {
    expect(calcularCobro(8000, 3000, 5000, false).ok).toBe(false);
    expect(calcularCobro(8000, 9000, 0, true).ok).toBe(false);
    expect(calcularCobro(8000, 0, 7999, false).ok).toBe(false);
  });
  it("todo QR confirmado cobra sin efectivo", () => {
    expect(calcularCobro(8000, 8000, 0, true)).toEqual({
      ok: true,
      efectivo: 0,
      qr: 8000,
      vuelto: 0,
    });
  });
});

describe("numeración", () => {
  it("formatea prefijo-000123", () => {
    expect(formatearNumero("C1", 123)).toBe("C1-000123");
  });
});

const prod = (
  id: string,
  codigo: string,
  nombre: string,
  barras: string | null = null,
): ProductoPos => ({
  id,
  codigo,
  codigoBarras: barras,
  nombre,
  unidad: "unidad",
  tipo: "producto",
  controlaSerie: false,
  garantiaMeses: null,
  precios: {
    contado: 1000,
    credito: null,
    mayorista: null,
    minimo: null,
    normal: null,
    express: null,
  },
  stockPorUbicacion: {},
  stockTotal: 0,
});

describe("siguienteSecuencia", () => {
  it("sigue al mayor contador visto, no al de montaje", () => {
    expect(siguienteSecuencia(5, 9)).toBe(10); // otra pestaña avanzó el local
    expect(siguienteSecuencia(12, 9)).toBe(13);
    expect(siguienteSecuencia(0, 0)).toBe(1);
    expect(siguienteSecuencia(7, 7, 20)).toBe(21); // tras un duplicado
  });
});

describe("secuenciaAgotada", () => {
  it("el sexto dígito es el tope", () => {
    expect(secuenciaAgotada(999_999)).toBe(false);
    expect(secuenciaAgotada(1_000_000)).toBe(true);
  });
});

describe("motivoNoVendible", () => {
  const servicio = { ...prod("s", "SRV-1", "Lavado"), tipo: "servicio" };
  it("un servicio solo se vende en lavandería", () => {
    expect(motivoNoVendible(servicio, "tienda")).toMatch(/lavandería/);
    // La lavandería vende por lista normal o express, no a contado.
    const lavado = { ...servicio, precios: { ...servicio.precios, normal: 15, express: null } };
    expect(motivoNoVendible(lavado, "lavanderia")).toBeNull();
    expect(motivoNoVendible(lavado, "lavanderia", "express")).toMatch(/exprés/);
    expect(
      motivoNoVendible({ ...lavado, precios: { ...lavado.precios, normal: null } }, "lavanderia"),
    ).toMatch(/normal/);
  });
  it("en lavandería solo se venden servicios", () => {
    expect(motivoNoVendible(prod("p", "P-1", "Cable"), "lavanderia")).toMatch(/servicios/);
  });
  it("un producto sin precio de contado no se vende en ningún negocio", () => {
    const sinPrecio = {
      ...prod("p", "P-1", "Cable"),
      precios: { ...servicio.precios, contado: null },
    };
    expect(motivoNoVendible(sinPrecio, "tienda")).toMatch(/precio/);
    expect(motivoNoVendible(prod("p", "P-1", "Cable"), "tienda")).toBeNull();
  });
});

describe("búsqueda", () => {
  const indice = crearIndice(
    [
      prod("1", "CEL-001", "Celular Demo", "7770000000011"),
      prod("2", "ACC-001", "Funda Cámara"),
      prod("3", "ACC-002", "Cargador"),
    ],
    new Map([["3", "Marca Y"]]),
  );
  it("busca por código, nombre, marca y barras, sin tildes ni mayúsculas", () => {
    expect(buscar(indice, "camara").map((p) => p.id)).toEqual(["2"]);
    expect(buscar(indice, "marca y").map((p) => p.id)).toEqual(["3"]);
    expect(buscar(indice, "acc-00").length).toBe(2);
    expect(buscar(indice, "cel zzz")).toEqual([]);
    expect(buscar(indice, "")).toEqual([]);
  });
  it("código exacto por código o barras", () => {
    expect(candidatosExactos(indice, "cel-001").map((p) => p.id)).toEqual(["1"]);
    expect(candidatosExactos(indice, "7770000000011").map((p) => p.id)).toEqual(["1"]);
    expect(candidatosExactos(indice, "CEL")).toEqual([]);
  });
  it("colisión entre el código de un producto y las barras de otro devuelve ambos, barras primero", () => {
    const ind = crearIndice(
      [prod("1", "123", "Uno"), prod("2", "B-2", "Dos", "123"), prod("3", "X", "Tres")],
      new Map(),
    );
    expect(candidatosExactos(ind, "123").map((p) => p.id)).toEqual(["2", "1"]);
  });
  it("colisión por mayúsculas devuelve ambos", () => {
    const ind = crearIndice([prod("1", "ABC", "Uno"), prod("2", "abc", "Dos")], new Map());
    expect(candidatosExactos(ind, "Abc").map((p) => p.id)).toEqual(["1", "2"]);
  });
  it("un producto con código y barras iguales no se duplica", () => {
    const ind = crearIndice([prod("1", "555", "Uno", "555")], new Map());
    expect(candidatosExactos(ind, "555").map((p) => p.id)).toEqual(["1"]);
  });
  it("buscar pone los exactos primero y sin repetir", () => {
    const ind = crearIndice(
      [prod("1", "A-1", "Caja 123"), prod("2", "123", "Uno"), prod("3", "B", "Dos", "123")],
      new Map(),
    );
    expect(buscar(ind, "123").map((p) => p.id)).toEqual(["3", "2", "1"]);
    expect(buscar(ind, "123", 2).map((p) => p.id)).toEqual(["3", "2"]);
  });
  it("2.000 productos con botones de características: una tecla en menos de 200 ms", () => {
    const productos = Array.from({ length: 2000 }, (_, i) =>
      prod(String(i), `P-${i}`, `Producto ${i} lote`),
    );
    const grande = crearIndice(
      productos,
      new Map(),
      new Map(productos.map((p, i) => [p.id, { pulgadas: i % 20, kg: i % 7 }])),
    );
    const t0 = performance.now();
    for (let i = 0; i < 100; i++) {
      const todas = coincidencias(grande, "producto");
      const elegido = seleccionVigente(todas, grande.caracteristicas, { pulgadas: 3 });
      filtrarPorCaracteristicas(todas, grande.caracteristicas, elegido);
      gruposDeCaracteristicas(todas, grande.caracteristicas, elegido);
    }
    expect((performance.now() - t0) / 100).toBeLessThan(200);
  });
  it("2.000 productos buscan en menos de 200 ms", () => {
    const grande = crearIndice(
      Array.from({ length: 2000 }, (_, i) => prod(String(i), `P-${i}`, `Producto ${i} lote`)),
      new Map(),
    );
    const t0 = performance.now();
    for (let i = 0; i < 100; i++) buscar(grande, "producto 19");
    expect((performance.now() - t0) / 100).toBeLessThan(200);
  });
});

describe("botones de características", () => {
  const ids = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1));
  const productos = ids(10).map((id) => ({ id }) as ProductoPos);
  const mapa = new Map<string, Record<string, number>>([
    ["1", { pulgadas: 32, watts: 40 }],
    ["2", { pulgadas: 32, watts: 80, kg: 4 }],
    ["3", { pulgadas: 43, watts: 80 }],
    ["4", { pulgadas: 43, kg: 5 }],
    ["5", { pulgadas: 9 }],
    ["6", { litros: 1 }],
  ]);

  it("como mucho 2 claves, las de mayor cobertura, con valores en orden numérico", () => {
    expect(gruposDeCaracteristicas(productos, mapa, {})).toEqual([
      {
        clave: "pulgadas",
        opciones: [
          { valor: 9, cantidad: 1 },
          { valor: 32, cantidad: 2 },
          { valor: 43, cantidad: 2 },
        ],
      },
      {
        clave: "watts",
        opciones: [
          { valor: 40, cantidad: 1 },
          { valor: 80, cantidad: 2 },
        ],
      },
    ]);
  });
  it("sin 2 valores o por debajo del 20 % no hay botones", () => {
    const unValor = new Map(ids(10).map((id) => [id, { pulgadas: 32 }]));
    expect(gruposDeCaracteristicas(productos, unValor, {})).toEqual([]);
    const pocos = new Map([
      ["1", { pulgadas: 32 }],
      ["2", { pulgadas: 43 }],
    ]);
    expect(gruposDeCaracteristicas(productos, pocos, {})).toHaveLength(1); // 2 de 10: justo el 20 %
    expect(gruposDeCaracteristicas([...productos, { id: "11" } as ProductoPos], pocos, {})).toEqual(
      [],
    );
  });
  it("lo elegido no cambia los contadores de su clave, sí los de las otras", () => {
    const [pulgadas, watts] = gruposDeCaracteristicas(productos, mapa, { pulgadas: 43 });
    expect(pulgadas!.opciones).toEqual(gruposDeCaracteristicas(productos, mapa, {})[0]!.opciones);
    expect(watts).toEqual({ clave: "watts", opciones: [{ valor: 80, cantidad: 1 }] });
  });
  it("una clave elegida se sigue mostrando aunque ya no llegue al mínimo", () => {
    const grupos = gruposDeCaracteristicas(productos, mapa, { litros: 1 });
    expect(grupos.map((g) => g.clave)).toContain("litros");
  });
  it("filtra y descarta lo elegido que ya no está entre las coincidencias", () => {
    expect(
      filtrarPorCaracteristicas(productos, mapa, { pulgadas: 32, watts: 80 }).map((p) => p.id),
    ).toEqual(["2"]);
    const elegido = { pulgadas: 32 };
    expect(seleccionVigente(productos, mapa, elegido)).toBe(elegido);
    expect(seleccionVigente(productos.slice(2), mapa, elegido)).toEqual({});
    expect(seleccionVigente([], undefined, elegido)).toEqual({});
    const nada = {};
    expect(seleccionVigente([], undefined, nada)).toBe(nada);
    // Cada valor existe, pero ningún producto tiene los dos: se suelta todo.
    expect(seleccionVigente(productos, mapa, { pulgadas: 32, kg: 5 })).toEqual({});
  });
});

describe("descontarStock", () => {
  const p = (id: string, aqui: number, otra: number) =>
    ({
      id,
      stockPorUbicacion: { u1: aqui, u2: otra },
      stockTotal: aqui + otra,
    }) as unknown as import("./domain").ProductoPos;
  it("resta en la ubicación del equipo, suma líneas repetidas y rehace el total", () => {
    const a = p("a", 5, 2);
    const b = p("b", 1, 0);
    const r = descontarStock([a, b], "u1", [
      { producto_id: "a", cantidad: 1 },
      { producto_id: "a", cantidad: 1.5 },
    ]);
    expect(r[0]).toMatchObject({ stockPorUbicacion: { u1: 2.5, u2: 2 }, stockTotal: 4.5 });
    expect(r[1]).toBe(b);
  });
  it("deja negativo el stock agotado (RN-04)", () => {
    const r = descontarStock([p("a", 1, 0)], "u1", [{ producto_id: "a", cantidad: 3 }]);
    expect(r[0]?.stockPorUbicacion.u1).toBe(-2);
  });
});

describe("descuentoDesdePorcentaje", () => {
  it("redondea hacia abajo: escribir el tope exacto no lo excede", () => {
    expect(descuentoDesdePorcentaje(12345, 1000)).toBe(1234); // 10 % de 123,45 = 12,345 -> 12,34
    expect(descuentoDesdePorcentaje(10109, 1000)).toBe(1010); // 10,109 -> 10,10
    expect(descuentoDesdePorcentaje(10000, 1050)).toBe(1050); // 10,5 %
    expect(descuentoDesdePorcentaje(999, 50)).toBe(4); // 0,04995
    expect(descuentoDesdePorcentaje(5000, 0)).toBe(0);
    expect(descuentoDesdePorcentaje(5000, 10000)).toBe(5000);
  });
  it("con el % igual al tope el descuento no excede tope * base", () => {
    for (const suma of [12345, 10109, 999, 1, 77777]) {
      const d = descuentoDesdePorcentaje(suma, 1000);
      expect(d * 10000).toBeLessThanOrEqual(suma * 1000);
    }
  });
});

const L = (productoId: string, importe: number) => ({ productoId, importe });

describe("repartirDescuento (replica registrar_venta)", () => {
  it("acumulado redondeado con 3 importes distintos (ids ya en orden)", () => {
    // acum 333 -> 4,995 = 5; acum 833 -> 12,495 = 12; acum 1000 -> 15
    expect(repartirDescuento([L("a", 333), L("b", 500), L("c", 167)], 15)).toEqual([5, 7, 3]);
    // 100 * 1000/6000 = 16,67 -> 17; 100 * 3000/6000 = 50; 100
    expect(repartirDescuento([L("a", 1000), L("b", 2000), L("c", 3000)], 100)).toEqual([
      17, 33, 50,
    ]);
  });
  it("el .5 exacto sube y la última línea absorbe el resto", () => {
    expect(repartirDescuento([L("a", 1), L("b", 1)], 1)).toEqual([1, 0]);
  });
  it("el orden es el del servidor (producto_id), no el del carrito", () => {
    // Carrito [b, a]; servidor recorre a y luego b: el centavo va a "a" aunque esté segunda.
    expect(repartirDescuento([L("b", 1000), L("a", 1000)], 1)).toEqual([0, 1]);
    // Tres iguales, 10 centavos: en orden de id los repartos son 3, 4, 3 (la del medio por id lleva el 4).
    expect(repartirDescuento([L("c", 1000), L("a", 1000), L("b", 1000)], 10)).toEqual([3, 3, 4]);
    // Mayúsculas y minúsculas comparan igual (uuid se ordena por su valor).
    expect(repartirDescuento([L("B", 1000), L("a", 1000)], 1)).toEqual([0, 1]);
  });
  it("mismo producto en dos líneas: desempate por posición", () => {
    expect(repartirDescuento([L("a", 1000), L("a", 1000)], 1)).toEqual([1, 0]);
  });
  it("una línea de importe 0 no recibe descuento", () => {
    expect(repartirDescuento([L("a", 0), L("b", 1000), L("c", 500)], 150)).toEqual([0, 100, 50]);
  });
  it("suma exacta y sin descuento devuelve ceros", () => {
    const partes = repartirDescuento([L("d", 1999), L("a", 3501), L("c", 777), L("b", 4)], 1234);
    expect(partes.reduce((x, y) => x + y, 0)).toBe(1234);
    expect(repartirDescuento([L("a", 100), L("b", 200)], 0)).toEqual([0, 0]);
  });
});
