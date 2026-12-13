#!/usr/bin/env bash
# Exporta cada manual de docs/manual/*.md a HTML (pandoc) y a PDF A4 (Playwright, con páginas en índice y remisiones: paginas.py). Sale en docs/manual/dist/.
# Requiere pandoc, python3, poppler (pdfinfo) y `pnpm --dir web install` (Chromium de Playwright instalado).
# MANUAL_DIR (opcional): otra carpeta con los .md, manual.css e img/, para probar el script sin tocar docs/manual.
set -euo pipefail

raiz="$(git rev-parse --show-toplevel)"
manual="${MANUAL_DIR:-$raiz/docs/manual}"
dist="$manual/dist"
mkdir -p "$dist"

declare -A titulos=(
  [vendedor]="Manual del vendedor"
  [lavanderia]="Manual de lavandería"
  [encargado-y-dueno]="Manual del encargado y del dueño"
  [contador]="Manual del contador"
)

for nombre in vendedor lavanderia encargado-y-dueno contador; do
  fuente="$manual/$nombre.md"
  [[ -f "$fuente" ]] || { echo "Falta $fuente" >&2; exit 1; }
  pandoc "$fuente" -s --embed-resources --css "$manual/manual.css" \
    --resource-path="$manual" --metadata pagetitle="${titulos[$nombre]}" --metadata lang=es \
    --toc --toc-depth=3 --metadata toc-title=Contenido \
    -o "$dist/$nombre.html"
  # Dos pasadas o más: escribe en el índice y en las remisiones la página real de cada encabezado
  python3 "$raiz/scripts/manual/paginas.py" "$raiz" "$dist/$nombre.html" "$dist/$nombre.pdf" "${titulos[$nombre]}" \
    $([[ $nombre == encargado-y-dueno ]] && echo dos-columnas)
  echo "OK $dist/$nombre.pdf"
done
