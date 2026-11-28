import { test, expect } from "@playwright/test";

test("procurement page renders", async ({ page, request }) => {
  const email = `e2e${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "E2E", organization_name: "E2E Org" },
  });
  const { access_token } = await reg.json();
  await page.goto("/app/");
  await page.evaluate((t) => localStorage.setItem("mako_token", t), access_token);
  await page.goto("/app/procurement");
  await expect(page.getByRole("heading", { name: "Procurement" })).toBeVisible();
});