import { test, expect } from "@playwright/test";

test("settings page can save organization settings", async ({ page, request }) => {
  const email = `settings${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "Settings", organization_name: "Settings Org" },
  });
  const token = (await reg.json()).access_token;
  await page.goto("/app/");
  await page.evaluate((t) => localStorage.setItem("mako_token", t), token);
  await page.goto("/app/settings");
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await page.getByRole("button", { name: /Organization/ }).click();
  await page.getByPlaceholder("Acme Holdings").fill("Acme Holdings");
  await page.getByRole("button", { name: "Save organization" }).click();
});