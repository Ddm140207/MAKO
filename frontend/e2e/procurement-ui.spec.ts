import { test, expect } from "@playwright/test";

test("procurement request can be created from UI", async ({ page, request }) => {
  const email = `ui${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "UI", organization_name: "UI Org" },
  });
  const token = (await reg.json()).access_token;
  await page.goto("/app/");
  await page.evaluate((t) => localStorage.setItem("mako_token", t), token);
  await page.goto("/app/procurement");
  await expect(page.getByRole("heading", { name: "Procurement" })).toBeVisible();
  await page.locator("input").nth(0).fill("UI Test Item");
  await page.locator("input").nth(1).fill("Created from Playwright");
  await page.locator("input").nth(2).fill("3");
  await page.getByRole("button", { name: "Create request" }).click();
  await expect(page.getByText("UI Test Item")).toBeVisible();
});