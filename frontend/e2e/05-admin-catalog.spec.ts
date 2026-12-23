import { expect, test } from "@playwright/test";
import { E2E_ADMIN, E2E_MEMBER, loginViaUi, logoutViaUi } from "./helpers/auth";

const DEMO_TASK_TITLE = "E2E testna naloga";

test("članu je admin stran zavrnjena, administrator pa ustvari in deaktivira nalogo", async ({ page }) => {
  await loginViaUi(page, E2E_MEMBER);
  await page.goto("/account/admin");
  await expect(page.getByRole("heading", { name: "Dostop zavrnjen" })).toBeVisible();

  await logoutViaUi(page);
  await loginViaUi(page, E2E_ADMIN);
  await page.goto("/account/admin");
  await expect(
    page.getByRole("heading", { name: "Upravljanje ločin in nalog" }),
  ).toBeVisible();

  await page.locator("#new-task-faction").selectOption({ label: "Intellect" });
  await page.locator("#new-task-difficulty").fill("4");
  await page.locator("#new-task-minutes").fill("30");
  await page.locator("#new-task-title").fill(DEMO_TASK_TITLE);
  await page
    .locator("#new-task-description")
    .fill("Natančna navodila za E2E preverjanje admin kataloga.");
  await page.getByRole("button", { name: "Ustvari nalogo" }).click();

  await expect(page.getByRole("status").first()).toBeVisible();

  await page.reload();
  const createdTask = page.locator("details", { hasText: DEMO_TASK_TITLE }).first();
  await expect(createdTask).toBeVisible();
  await expect(createdTask).toContainText("Aktivna");

  await createdTask.locator("summary").click();
  await createdTask.getByRole("button", { name: "Deaktiviraj nalogo" }).click();
  await expect(createdTask.getByRole("status")).toBeVisible();

  await page.reload();
  const deactivatedTask = page.locator("details", { hasText: DEMO_TASK_TITLE }).first();
  await expect(deactivatedTask).toContainText("Neaktivna");

  await deactivatedTask.locator("summary").click();
  await expect(
    deactivatedTask.getByRole("button", { name: "Aktiviraj nalogo" }),
  ).toBeVisible();
});
