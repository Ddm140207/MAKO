import { test, expect } from "@playwright/test";

test("billing page renders and can checkout a plan", async ({ page, request }) => {
  const email = `billingui${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "Billing UI", organization_name: "Billing UI Org" },
  });
  const token = (await reg.json()).access_token;

  await page.goto("/app/");
  await page.evaluate((t) => localStorage.setItem("mako_token", t), token);
  await page.goto("/app/subscriptions");
  await expect(page.getByRole("heading", { name: "Subscriptions" })).toBeVisible();
  await page.getByRole("button", { name: "Checkout" }).first().click();
});