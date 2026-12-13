import { readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { IMG } from "./util";

// Último spec: comprueba que la corrida dejó EXACTAMENTE las capturas que declaran los manuales. Solo corre en una
// corrida completa (con `-g` o un archivo suelto se salta, y alcanza). Un `<!-- captura: nombre | … -->` sin PNG, con
// una PNG anterior a esta corrida o con una PNG que nadie declara hace fallar.
const MANUALES = ["vendedor", "lavanderia", "encargado-y-dueno", "contador"];
const inicio = Number(process.env.CAPTURAS_INICIO);

test("todas las capturas declaradas se generaron en esta corrida", () => {
  test.skip(!!process.env.CAPTURAS_PARCIAL, "corrida parcial");
  expect(inicio, "falta CAPTURAS_INICIO: se corre con playwright.manual.config.ts").toBeGreaterThan(
    0,
  );
  const declaradas = new Set<string>();
  for (const m of MANUALES) {
    const md = readFileSync(resolve(IMG, `../${m}.md`), "utf8");
    for (const [, nombre] of md.matchAll(/<!--\s*captura:\s*([\w-]+)\s*\|/g))
      declaradas.add(nombre!);
  }
  const enDisco = readdirSync(IMG).filter((f) => f.endsWith(".png"));
  const faltan = [...declaradas].filter((n) => !enDisco.includes(`${n}.png`));
  const viejas = [...declaradas].filter(
    (n) => enDisco.includes(`${n}.png`) && statSync(`${IMG}/${n}.png`).mtimeMs < inicio,
  );
  const sobran = enDisco.filter((f) => !declaradas.has(f.replace(/\.png$/, "")));
  expect({ declaradas: declaradas.size, faltan, viejas, sobran }).toEqual({
    declaradas: declaradas.size,
    faltan: [],
    viejas: [],
    sobran: [],
  });
});
