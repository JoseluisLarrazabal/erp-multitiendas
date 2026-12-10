"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { FotoAmpliable } from "@/components/ui/foto-ampliable";
import { cn } from "@/lib/utils";

const BASE =
  "bg-muted text-muted-foreground grid shrink-0 place-items-center overflow-hidden rounded-md border";

// Miniatura de producto que se amplía al tocarla; sin foto, un ícono. `className` fija el tamaño (size-*).
export function MiniaturaProducto({
  url,
  nombre,
  className,
}: {
  url?: string;
  nombre: string;
  className: string;
}) {
  // Foto que no carga (URL vencida): ícono. Se reintenta si cambia la URL.
  const [rota, setRota] = useState<string>();
  if (!url || rota === url) {
    return (
      <span className={cn(BASE, className)}>
        <Package className="size-1/2" aria-hidden />
      </span>
    );
  }
  return (
    <FotoAmpliable url={url} nombre={nombre} className={cn(BASE, className)}>
      {/* Decorativa: el botón ya lleva el nombre. URL firmada con vencimiento: next/image no la cachea bien. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt=""
        className="size-full object-cover"
        loading="lazy"
        onError={() => setRota(url)}
      />
    </FotoAmpliable>
  );
}
