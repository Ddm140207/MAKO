import { test, expect } from "@playwright/test";

test("login and navigate", async ({ page, request }) => {
  const email = `pw${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "PW", organization_name: "PW Org" },
  });
  const { access_token } = await reg.json();
  await page.goto("/app/");
  await page.evaluate((t) => localStorage.setItem("mako_token", t), access_token);
  await page.goto("/app/overview");
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.goto("/app/approvals");
  await expect(page.getByRole("heading", { name: "Approvals" })).toBeVisible();
});