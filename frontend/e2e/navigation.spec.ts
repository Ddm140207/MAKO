import { test, expect } from "@playwright/test";

test("dashboard pages render", async ({ page, request }) => {
  const email = `nav${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "Nav", organization_name: "Nav Org" },
  });
  const { access_token } = await reg.json();
  await page.goto("/app/");
  await page.evaluate((t) => localStorage.setItem("mako_token", t), access_token);
  for (const [path, heading] of [
    ["/app/approvals", "Approvals"],
    ["/app/calls", "Communication"],
    ["/app/audit", "Audit Log"],
    ["/app/storage", "Business Knowledge"],
    ["/app/settings", "Settings"],
    ["/app/treasury", "Treasury"],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
});