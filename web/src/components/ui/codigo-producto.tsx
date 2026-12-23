import { cn } from "@/lib/utils";

// Código interno del producto, siempre reconocible (RF-CAT-01). El lector de pantalla oye "Código".
export function CodigoProducto({ codigo, className }: { codigo: string; className?: string }) {
  return (
    <span
      className={cn("text-foreground font-mono text-[13px] font-semibold wrap-anywhere", className)}
    >
      <span aria-hidden>Cód. </span>
      <span className="sr-only">Código </span>
      {codigo}
    </span>
  );
}
