import { expect, test } from "@playwright/test";
import { E2E_MEMBER, loginViaUi } from "./helpers/auth";

test("član odpre tedensko nalogo, odda dokazilo in potrdi stanje po osvežitvi", async ({ page }) => {
  await loginViaUi(page, E2E_MEMBER);

  const intellectCard = page.getByRole("link", { name: "Odpri ločino Intellect" });
  if ((await intellectCard.count()) === 0) {
    await page.goto("/account/profile");
    await page
      .locator("label", { hasText: "Intellect" })
      .locator('input[type="checkbox"][name="factionIds"]')
      .check();
    await page.getByRole("button", { name: "Shrani izbor" }).click();
    await expect(page.locator('#factions p[role="status"]')).toContainText("Izbira ločin je shranjena.");
    await page.goto("/account");
  }

  await page.getByRole("link", { name: "Odpri ločino Intellect" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Intellect" })).toBeVisible();

  const firstTask = page.locator("details").first();
  await expect(firstTask).toBeVisible();
  const taskTitle = ((await firstTask.locator("summary").innerText()).split("\n")[0] ?? "").trim();

  await firstTask.locator("summary").click();
  await firstTask.locator('textarea[name="workDescription"]').fill(
    "Opravil sem E2E preverjanje tedenske naloge in zapisal povzetek.",
  );
  await firstTask.locator('textarea[name="reflectionText"]').fill(
    "Naloga pomaga ohranjati doslednost in jasen napredek.",
  );
  await firstTask.getByRole("button", { name: "Oddaj dokazilo" }).click();

  await expect(firstTask).toContainText("Awaiting Review");

  await page.reload();
  const updatedTask = page.locator("details", { hasText: taskTitle }).first();
  await expect(updatedTask).toContainText("Awaiting Review");

  await updatedTask.locator("summary").click();
  await expect(
    updatedTask.getByText("Dokazilo je oddano in čaka na preverjanje."),
  ).toBeVisible();
});
