import { expect, test } from "@playwright/test";

test("uporabnik pregleda ločine, opravi preizkus in ponastavi odgovore", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Seznam ločin" }).click();
  await expect(page).toHaveURL(/\/factions$/);

  for (const factionName of ["Altruism", "Intellect", "Grit", "Harmony", "Verity"]) {
    await expect(page.getByRole("heading", { name: factionName })).toBeVisible();
  }

  await page.getByRole("link", { name: "Opravi preizkus za priporočilo ločine" }).click();
  await expect(page).toHaveURL(/\/factions\/quiz$/);

  await page.getByRole("button", { name: "Izračunaj priporočilo ločine" }).click();
  await expect(page.locator('p[role="alert"]')).toBeVisible();

  for (let index = 1; index <= 10; index += 1) {
    await page.locator(`#q${index}_i`).check();
  }

  await expect(page.getByText("Odgovorjeno: 10 / 10")).toBeVisible();
  await page.getByRole("button", { name: "Izračunaj priporočilo ločine" }).click();

  await expect(page.getByRole("heading", { name: "Priporočena ločina: Intellect" })).toBeVisible();
  await expect(page.locator('section[role="status"]')).toContainText("100 %");

  await page.getByRole("button", { name: "Ponovi preizkus" }).click();
  await expect(page.getByText("Odgovorjeno: 0 / 10")).toBeVisible();
});
