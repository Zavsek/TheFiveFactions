import { expect, type Page } from "@playwright/test";

export type E2eUserCredentials = {
  email: string;
  password: string;
  username: string;
};

export const E2E_MEMBER: E2eUserCredentials = {
  email: process.env.E2E_MEMBER_EMAIL?.trim() || "member@e2e.test",
  password: process.env.E2E_MEMBER_PASSWORD?.trim() || "E2eMember!123",
  username: process.env.E2E_MEMBER_USERNAME?.trim() || "e2e_member",
};

export const E2E_ADMIN: E2eUserCredentials = {
  email: process.env.E2E_ADMIN_EMAIL?.trim() || "admin@e2e.test",
  password: process.env.E2E_ADMIN_PASSWORD?.trim() || "E2eAdmin!123",
  username: process.env.E2E_ADMIN_USERNAME?.trim() || "e2e_admin",
};

export async function loginViaUi(
  page: Page,
  credentials: E2eUserCredentials,
): Promise<void> {
  await page.goto("/login");
  await page.locator("#email").fill(credentials.email);
  await page.locator("#password").fill(credentials.password);
  await page.getByRole("button", { name: "Prijava" }).click();
  await expect(page).toHaveURL(/\/account(\?.*)?$/);
}

export async function logoutViaUi(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Odjava" }).click();
  await expect(page).toHaveURL(/\/login\?status=signed-out/);
}
