// Cliente de Supabase falso para pruebas unitarias: las consultas devuelven filas fijas por tabla (los filtros se
// ignoran) y las RPC las decide el test. Todo inventado.
import type { Cliente } from "../src/escribir.ts";

type Respuesta = { data: unknown; error: { message: string } | null };

export function crearFalso(
  tablas: Record<string, unknown[]>,
  rpc: (nombre: string, args: Record<string, unknown>) => Respuesta | undefined,
): { cliente: Cliente; llamadas: { nombre: string; args: Record<string, unknown> }[] } {
  const llamadas: { nombre: string; args: Record<string, unknown> }[] = [];
  const consulta = (tabla: string) => {
    // Un solo bloque de filas por consulta: la paginación pide otra página solo si esta viene llena (1000).
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "in", "order", "range"]) q[m] = () => q;
    q.then = (ok: (r: Respuesta) => unknown) => Promise.resolve({ data: tablas[tabla] ?? [], error: null }).then(ok);
    return q;
  };
  const cliente = {
    from: consulta,
    rpc: async (nombre: string, args: Record<string, unknown>) => {
      llamadas.push({ nombre, args });
      if (nombre === "costos_stock") return { data: [], error: null };
      return rpc(nombre, args) ?? { data: null, error: null };
    },
  } as unknown as Cliente;
  return { cliente, llamadas };
}
