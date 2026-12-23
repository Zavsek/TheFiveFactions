import { expect, test } from "@playwright/test";
import { E2E_MEMBER, logoutViaUi } from "./helpers/auth";

test("uporabnik preveri zaščito dostopa, napačno prijavo, veljavno prijavo, osvežitev in odjavo", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login\?status=required/);
  await expect(page.locator('form p[role="status"]')).toContainText("Za dostop do računa se prijavi.");

  await page.locator("#email").fill(E2E_MEMBER.email);
  await page.locator("#password").fill("WrongPass!1");
  await page.getByRole("button", { name: "Prijava" }).click();
  await expect(page.locator('form p[role="alert"]')).toContainText("E-poštni naslov ali geslo ni pravilno.");

  await page.locator("#email").fill(E2E_MEMBER.email);
  await page.locator("#password").fill(E2E_MEMBER.password);
  await page.getByRole("button", { name: "Prijava" }).click();

  await expect(page).toHaveURL(/\/account(\?.*)?$/);
  await expect(page.getByRole("heading", { name: `Hej, ${E2E_MEMBER.username}` })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/account(\?.*)?$/);
  await expect(page.getByRole("heading", { name: `Hej, ${E2E_MEMBER.username}` })).toBeVisible();

  await logoutViaUi(page);
  await expect(page.locator('form p[role="status"]')).toContainText("Uspešno si se odjavil_a.");
});
