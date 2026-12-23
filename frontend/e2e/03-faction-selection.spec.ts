import { expect, test } from "@playwright/test";
import { E2E_MEMBER, loginViaUi } from "./helpers/auth";

test("član izbere več ločin v profilu in potrdi status Divergent po osvežitvi", async ({ page }) => {
  await loginViaUi(page, E2E_MEMBER);

  await page.getByRole("link", { name: "PROFIL — urejanje profila in ločin" }).click();
  await expect(page).toHaveURL(/\/account\/profile$/);

  const altruismCheckbox = page
    .locator("label", { hasText: "Altruism" })
    .locator('input[type="checkbox"][name="factionIds"]');
  const intellectCheckbox = page
    .locator("label", { hasText: "Intellect" })
    .locator('input[type="checkbox"][name="factionIds"]');

  await altruismCheckbox.check();
  await intellectCheckbox.check();
  await page.getByRole("button", { name: "Shrani izbor" }).click();

  await expect(page.locator('#factions p[role="status"]')).toContainText("Izbira ločin je shranjena.");
  await expect(page.locator("#factions").getByText("Divergent", { exact: true })).toBeVisible();

  await page.goto("/account");
  await page.reload();

  await expect(page.getByRole("link", { name: "Odpri ločino Altruism" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Odpri ločino Intellect" })).toBeVisible();
  await expect(page.getByText("Divergent", { exact: true }).first()).toBeVisible();
});
