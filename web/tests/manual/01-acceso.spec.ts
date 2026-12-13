import { test } from "@playwright/test";
import { foto } from "./util";

test.use({ storageState: { cookies: [], origins: [] } });
test("login", async ({ page }) => {
  await page.goto("/login");
  await foto(page, "login", [
    [page.getByLabel("Correo"), 1],
    [page.getByLabel("Contraseña"), 2],
    [page.getByRole("button", { name: "Ingresar" }), 3],
  ]);
});
