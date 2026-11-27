import { test, expect } from "@playwright/test";

test("organization settings lifecycle via API", async ({ request }) => {
  const email = `orgsettings${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "Org", organization_name: "Org Settings" },
  });
  const token = (await reg.json()).access_token;
  const h = { Authorization: `Bearer ${token}` };

  const initial = await request.get("http://127.0.0.1:8000/api/v1/organization/settings", { headers: h });
  expect(initial.ok()).toBeTruthy();

  const updated = await request.put("http://127.0.0.1:8000/api/v1/organization/settings", {
    headers: h,
    data: { settings: { theme: "dark", locale: "en" } },
  });
  expect(updated.ok()).toBeTruthy();
  expect((await updated.json()).settings.theme).toBe("dark");

  const fetched = await request.get("http://127.0.0.1:8000/api/v1/organization/settings", { headers: h });
  expect((await fetched.json()).settings.locale).toBe("en");
});