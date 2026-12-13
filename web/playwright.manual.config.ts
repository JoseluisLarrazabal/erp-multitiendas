import { defineConfig, devices } from "@playwright/test";

// Capturas del manual de usuario (docs/manual/img). Config aparte: el CI corre `playwright test` con la config por
// defecto y no debe correr esto. Uso: `pnpm build && pnpm manual:capturas` contra el Supabase local con el seed.
// 99-completo.spec.ts compara contra estas dos variables (los workers las heredan): inicio de la corrida y si es parcial.
process.env.CAPTURAS_INICIO ??= String(Date.now());
process.env.CAPTURAS_PARCIAL ??= process.argv.some((a) =>
  /^(-g|-gv|--grep(-invert)?(=.*)?|--last-failed|.*\.spec\.ts)$/.test(a),
)
  ? "1"
  : "";

export default defineConfig({
  testDir: "tests/manual",
  workers: 1,
  retries: 0,
  reporter: "list",
  // es-BO: fechas día/mes/año (15/12/2026) y coma decimal. Chromium dibuja el <input type="date"> con el idioma de su
  // interfaz (--lang), no con el de la página, y lo toma del entorno (LANGUAGE).
  use: {
    baseURL: "http://localhost:3000",
    viewport: { width: 1280, height: 800 },
    locale: "es-BO",
    launchOptions: {
      args: ["--lang=es-BO"],
      env: { ...process.env, LANGUAGE: "es_BO:es", LC_ALL: "es_BO.UTF-8" },
    },
  },
  projects: [
    // Reutiliza los logins de E2E (guarda tests/e2e/.auth/*.json).
    { name: "setup", testDir: "tests/e2e", testMatch: /auth\.setup\.ts/ },
    {
      name: "capturas",
      dependencies: ["setup"],
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: "pnpm start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
});
