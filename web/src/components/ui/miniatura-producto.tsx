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
  const icono = <Package className="size-1/2" aria-hidden />;
  if (!url) return <span className={cn(BASE, className)}>{icono}</span>;
  // Con foto rota el botón sigue: al abrirlo la ventana avisa que no cargó (y no se desmonta si ya estaba abierta).
  return (
    <FotoAmpliable url={url} nombre={nombre} className={cn(BASE, className)}>
      {rota === url ? (
        icono
      ) : (
        <>
          {/* Decorativa: el botón ya lleva el nombre. URL firmada con vencimiento: next/image no la cachea bien. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt=""
            className="size-full object-cover"
            loading="lazy"
            // Con SSR la imagen puede fallar antes de hidratar y el onError se pierde: al montar se revisa si ya falló.
            // Un lazy aún no pedido tiene complete=false, no cuenta como rota.
            ref={(img) => {
              if (img?.complete && img.naturalWidth === 0) setRota(url);
            }}
            onError={() => setRota(url)}
          />
        </>
      )}
    </FotoAmpliable>
  );
}
