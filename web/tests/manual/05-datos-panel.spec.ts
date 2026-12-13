import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { abrirCaja, apiComo, equipoPropio, NEGOCIOS, rutaAuth } from "../e2e/helpers";
import { ubicaciones } from "../e2e/inventario-helpers";
import { tienda } from "../e2e/pos-helpers";
import { crearCliente, crearProductoManual } from "./util";

// Datos de las pantallas del panel (dashboard, reconciliación, cajas, créditos, compras, insumos). Una sola vez por base.
test.use({ storageState: rutaAuth("dueno") });
const ENCARGADO = "c0000000-0000-0000-0000-000000000002";
const LAV = NEGOCIOS.lavanderia.id;
const ok = (r: { status: number; json: unknown }) =>
  expect(r.status, JSON.stringify(r.json)).toBeLessThan(300);

type Fila = Record<string, unknown> & { id: string };
async function venta(
  cuenta: "encargadoTienda",
  c: {
    equipoId: string;
    prefijo: string;
    cajaId: string;
    n: number;
    items: { id: string; cantidad: number; precio: number }[];
    descuento?: number;
    pagos: object[];
    offline?: boolean;
  },
) {
  const bruto = c.items.reduce((t, i) => t + i.cantidad * i.precio, 0);
  const r = await apiComo(cuenta, "rpc/registrar_venta", {
    metodo: "POST",
    cuerpo: {
      p_venta: {
        id: randomUUID(),
        dispositivo_id: c.equipoId,
        caja_sesion_id: c.cajaId,
        numero: `${c.prefijo}-${String(c.n).padStart(6, "0")}`,
        creada_en_cliente: new Date().toISOString(),
        descuento: c.descuento ?? 0,
        total: bruto - (c.descuento ?? 0),
        items: c.items.map((i) => ({
          producto_id: i.id,
          lista: "contado",
          cantidad: i.cantidad,
          precio_unitario: i.precio,
          descuento: 0,
        })),
        pagos: c.pagos,
      },
      ...(c.offline
        ? { p_offline: { vendedor_id: ENCARGADO, tipo_cambio: null, numero_impreso: null } }
        : {}),
    },
  });
  ok(r);
}
const codigoDe = async (codigo: string, negocio = tienda) =>
  (
    (await apiComo("dueno", `productos?select=id&negocio_id=eq.${negocio}&codigo=eq.${codigo}`))
      .json as Fila[]
  )[0]!.id;

test("datos del panel", async ({ browser }) => {
  test.setTimeout(300_000);
  const u = await ubicaciones();

  // Un producto bajo su mínimo (Parlante portátil: 6 en stock) para "Stock bajo".
  const par = (
    (await apiComo("dueno", `productos?select=*&negocio_id=eq.${tienda}&codigo=eq.PAR-001`))
      .json as Fila[]
  )[0]!;
  ok(
    await apiComo("dueno", "rpc/guardar_producto", {
      metodo: "POST",
      cuerpo: {
        p_negocio_id: tienda,
        p_datos: {
          id: par.id,
          codigo: "PAR-001",
          codigo_barras: par.codigo_barras,
          nombre: par.nombre,
          marca: par.marca,
          modelo: par.modelo,
          categoria_id: par.categoria_id,
          tipo: par.tipo,
          unidad: par.unidad,
          controla_serie: par.controla_serie,
          garantia_meses: par.garantia_meses,
          stock_minimo: 10,
          peso_paquete_kg: par.peso_paquete_kg,
        },
      },
    }),
  );

  // Producto sin stock: la venta sin conexión lo deja en negativo.
  const soporte = await crearProductoManual(browser, {
    nombre: "Soporte para celular",
    codigo: "SOP-001",
    dibujo: "funda",
    contado: 35,
  });

  // Dos proveedores con deuda (compra a crédito) y un pago parcial al primero.
  const AUD = await codigoDe("AUD-001");
  const REL = await codigoDe("REL-001");
  for (const [nombre, contacto, producto, cantidad, costo, pago] of [
    ["Distribuidora Andina", "Marcos Rojas, 70000003", AUD, 10, 70, 300],
    ["Importadora El Sol", "ventas@ejemplo.com", REL, 8, 50, 0],
  ] as const) {
    const p = await apiComo("dueno", "rpc/guardar_proveedor", {
      metodo: "POST",
      cuerpo: { p_negocio_id: tienda, p_datos: { nombre, contacto } },
    });
    ok(p);
    ok(
      await apiComo("dueno", "rpc/registrar_compra", {
        metodo: "POST",
        cuerpo: {
          p_compra: {
            id: randomUUID(),
            negocio_id: tienda,
            proveedor_id: p.json,
            ubicacion_id: u.tienda,
            condicion: "credito",
            total: cantidad * costo,
            items: [{ producto_id: producto, cantidad, costo_unitario: costo }],
          },
        },
      }),
    );
    if (pago)
      ok(
        await apiComo("dueno", "rpc/pagar_proveedor", {
          metodo: "POST",
          cuerpo: {
            p_pago: {
              id: randomUUID(),
              negocio_id: tienda,
              proveedor_id: p.json,
              monto: pago,
              medio: "efectivo",
            },
          },
        }),
      );
  }

  // Crédito inicial con la primera cuota vencida hace 40 días.
  const cliente = await crearCliente("Pedro Aliaga", { ci_nit: "7654321", telefono: "70000005" });
  ok(
    await apiComo("dueno", "rpc/crear_credito_inicial", {
      metodo: "POST",
      cuerpo: {
        p_id: randomUUID(),
        p_negocio_id: tienda,
        p_cliente_id: cliente,
        p_capital: 300,
        p_cuotas: 3,
        p_primera: new Date(Date.now() - 40 * 86_400_000).toISOString().slice(0, 10),
      },
    }),
  );

  // Caja 3: primera sesión con lo "por revisar" (descuento sobre el tope, stock negativo, gasto mayor al efectivo).
  const c3 = await equipoPropio(tienda, u.tienda, "C3", "Caja 3");
  const sesionA = await abrirCaja(tienda, c3);
  await venta("encargadoTienda", {
    equipoId: c3.id,
    prefijo: "C3",
    cajaId: sesionA,
    n: 1,
    items: [
      { id: AUD, cantidad: 1, precio: 120 },
      { id: REL, cantidad: 1, precio: 90 },
    ],
    descuento: 60,
    pagos: [{ medio: "efectivo", monto: 150 }],
    offline: true,
  });
  await venta("encargadoTienda", {
    equipoId: c3.id,
    prefijo: "C3",
    cajaId: sesionA,
    n: 2,
    items: [{ id: soporte.id, cantidad: 1, precio: 35 }],
    pagos: [{ medio: "efectivo", monto: 35 }],
    offline: true,
  });
  ok(
    await apiComo("encargadoTienda", "rpc/registrar_movimiento_caja", {
      metodo: "POST",
      cuerpo: {
        p_id: randomUUID(),
        p_sesion_id: sesionA,
        p_tipo: "gasto",
        p_monto: 400,
        p_motivo: "Pago del técnico de la alarma",
        p_offline: { creada_en: new Date().toISOString(), usuario_id: ENCARGADO },
      },
    }),
  );
  // Ventas posteriores al gasto: el movimiento queda marcado, pero la caja cierra con un esperado positivo (100 + 150 + 35 + 450 - 400).
  await venta("encargadoTienda", {
    equipoId: c3.id,
    prefijo: "C3",
    cajaId: sesionA,
    n: 3,
    items: [{ id: REL, cantidad: 5, precio: 90 }],
    pagos: [{ medio: "efectivo", monto: 450 }],
  });
  ok(
    await apiComo("dueno", "rpc/cerrar_caja", {
      metodo: "POST",
      cuerpo: { p_sesion_id: sesionA, p_monto_contado: 335 },
    }),
  );

  // Segunda sesión: ventas en efectivo y QR, un gasto y una diferencia. Se deja cerrada (la usa el detalle de caja).
  const sesionB = await abrirCaja(tienda, c3);
  await venta("encargadoTienda", {
    equipoId: c3.id,
    prefijo: "C3",
    cajaId: sesionB,
    n: 4,
    items: [
      { id: AUD, cantidad: 1, precio: 120 },
      { id: REL, cantidad: 1, precio: 90 },
    ],
    pagos: [
      { medio: "efectivo", monto: 110 },
      { medio: "qr", monto: 100, verificado: true },
    ],
  });
  await venta("encargadoTienda", {
    equipoId: c3.id,
    prefijo: "C3",
    cajaId: sesionB,
    n: 5,
    items: [{ id: REL, cantidad: 2, precio: 90 }],
    pagos: [{ medio: "efectivo", monto: 180 }],
  });
  ok(
    await apiComo("encargadoTienda", "rpc/registrar_movimiento_caja", {
      metodo: "POST",
      cuerpo: {
        p_id: randomUUID(),
        p_sesion_id: sesionB,
        p_tipo: "gasto",
        p_monto: 30,
        p_motivo: "Cinta de embalaje",
      },
    }),
  );
  ok(
    await apiComo("encargadoTienda", "rpc/registrar_movimiento_caja", {
      metodo: "POST",
      cuerpo: {
        p_id: randomUUID(),
        p_sesion_id: sesionB,
        p_tipo: "retiro",
        p_monto: 20,
        p_motivo: "Retiro para depósito en el banco",
      },
    }),
  );
  ok(
    await apiComo("dueno", "rpc/cerrar_caja", {
      metodo: "POST",
      cuerpo: { p_sesion_id: sesionB, p_monto_contado: 335 },
    }),
  );

  // Insumo de la lavandería.
  const ins = await apiComo("encargadoLavanderia", "rpc/guardar_producto", {
    metodo: "POST",
    cuerpo: {
      p_negocio_id: LAV,
      p_datos: {
        codigo: "INS-001",
        nombre: "Detergente líquido",
        tipo: "insumo",
        unidad: "unidad",
        stock_minimo: 2,
      },
    },
  });
  ok(ins);
  const ub = (await apiComo("encargadoLavanderia", `ubicaciones?select=id&negocio_id=eq.${LAV}`))
    .json as { id: string }[];
  ok(
    await apiComo("encargadoLavanderia", "rpc/registrar_entrada", {
      metodo: "POST",
      cuerpo: {
        p_operacion_id: randomUUID(),
        p_negocio_id: LAV,
        p_producto_id: ins.json,
        p_ubicacion_id: ub[0]!.id,
        p_cantidad: 10,
        p_costo_unitario: 5,
        p_motivo: null,
      },
    }),
  );
});
