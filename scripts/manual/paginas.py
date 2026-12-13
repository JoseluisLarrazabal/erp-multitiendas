#!/usr/bin/env python3
"""Genera el PDF de un manual con número de página en el índice y en las remisiones «Título» (pág. N).
Chromium no tiene target-counter: se renderiza con un marcador invisible (§n§) en cada encabezado, se busca en qué
página del PDF cae (pdftotext) y se repite hasta que los números escritos coinciden con los reales. El PDF final va sin marcadores.
(Ni los destinos de pdfinfo -dests ni un marcador absoluto sirven: Chromium los deja en la página anterior si el encabezado abre página.)
Uso: paginas.py RAIZ_REPO HTML_PANDOC PDF_SALIDA "Título del manual" [dos-columnas]"""
import html, re, subprocess, sys
from urllib.parse import unquote

raiz, fuente, pdf, titulo = sys.argv[1:5]
columnas = len(sys.argv) > 5 and sys.argv[5] == "dos-columnas"
norm = lambda t: re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", "", t))).strip()

doc = open(fuente, encoding="utf-8").read()
cabeza, cuerpo = doc.split("<body", 1)

# Encabezados reales: id -> texto
encab = {i: norm(t) for i, t in re.findall(r'<h[1-6] id="([^"]+)"[^>]*>(.*?)</h[1-6]>', cuerpo, re.S)}
por_texto = {}
for i, t in encab.items():
    por_texto.setdefault(t, []).append(i)

# Los números se escriben como \0id\0 y se sustituyen en cada pasada
num = lambda i: f"\0{i}\0"
usados = set()

# Índice: título + puntos + página
def fila(m):
    i = unquote(m.group(2))
    usados.add(i)
    return f'{m.group(1)}<span class="t">{m.group(3)}</span><span class="d"></span><span class="pg">{num(i)}</span></a>'
ini = cuerpo.index('<nav id="TOC"')
fin = cuerpo.index("</nav>", ini)
toc = re.sub(r'(<a href="#([^"]+)"[^>]*>)(.*?)</a>', fila, cuerpo[ini:fin], flags=re.S)
if columnas:
    toc = toc.replace('<nav id="TOC"', '<nav id="TOC" class="dos-columnas"', 1)
resto = cuerpo[fin:]

# Remisiones «…» en el texto (no en encabezados, enlaces ni código)
def remision(m):
    t = norm(m.group(1))
    ids = por_texto.get(t, [])
    if len(ids) != 1:
        sys.exit(f"Remisión {'ambigua' if ids else 'rota'}: «{t}» ({'varios encabezados' if ids else 'no hay encabezado igual'})")
    usados.add(ids[0])
    return f'<a class="ref" href="#{ids[0]}">«{m.group(1)}» (pág.&nbsp;{num(ids[0])})</a>'

salta = 0
partes = []
for tok in re.split(r"(<[^>]*>)", resto):
    if tok.startswith("<"):
        m = re.match(r"<(/?)(h[1-6]|a|code|pre|script|style)\b", tok)
        if m:
            salta += -1 if m.group(1) else 1
    elif not salta and "«" in tok:
        if re.search("[«»]", re.sub(r"«[^»]*»", "", tok)):
            sys.exit(f"Remisión sin cerrar o con etiquetas dentro: {norm(tok)[:80]}")
        tok = re.sub(r"«([^»]*)»", remision, tok)
    partes.append(tok)
plantilla = (cabeza.replace("</head>", f'<style>@page {{ @bottom-center {{ content: "{titulo} · Página " counter(page); }} }}</style></head>', 1)
             + "<body" + cuerpo[:ini] + toc + "".join(partes))

ids = list(encab)
marcar = lambda t: re.sub(r'(<h[1-6] id="([^"]+)"[^>]*>)', lambda m: f'{m.group(1)}<span class="mk">§{ids.index(m.group(2))}§</span>', t)
CSS_MK = "<style>.mk { font-size: 1px; line-height: 0; color: #fff; }</style></head>"

def render(texto, marcadores):
    t = marcar(texto) if marcadores else texto
    t = t.replace("</head>", CSS_MK, 1) if marcadores else t
    open(fuente, "w", encoding="utf-8").write(t)
    subprocess.run(["pnpm", "--dir", f"{raiz}/web", "exec", "playwright", "pdf", "--paper-format", "A4",
                    "file://" + fuente, pdf], check=True, capture_output=True)

def paginas_del_pdf():
    txt = subprocess.run(["pdftotext", pdf, "-"], capture_output=True, text=True, check=True).stdout
    res = {}
    for n, pagina in enumerate(txt.split("\f"), 1):
        for k in re.findall(r"§(\d+)§", pagina):
            res.setdefault(ids[int(k)], n)
    return res

actual = {}
poner = lambda: re.sub(r"\0([^\0]*)\0", lambda m: str(actual.get(m.group(1), "00")), plantilla)
for intento in range(4):
    render(poner(), True)
    real = paginas_del_pdf()
    falta = sorted(usados - real.keys())
    if falta:
        sys.exit(f"No se encontró en el PDF el encabezado: {falta}")
    nuevo = {i: real[i] for i in usados}
    if nuevo == actual:
        break
    actual = nuevo
else:
    sys.exit("Los números de página no convergen en 4 pasadas")
npag = lambda: re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout).group(1)
paginas = npag()
render(poner(), False)  # versión final, sin marcadores (casi sin ancho: font-size 1px)
if npag() != paginas:
    sys.exit("El PDF final cambió de páginas respecto al medido")
print(f"páginas correctas tras {intento + 1} pasadas")
