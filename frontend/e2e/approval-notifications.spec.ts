import { test, expect } from "@playwright/test";

test("approval and notification lifecycle via API", async ({ request }) => {
  const email = `approval${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "Approval", organization_name: "Approval Org" },
  });
  const token = (await reg.json()).access_token;
  const h = { Authorization: `Bearer ${token}` };

  const operation = await request.post("http://127.0.0.1:8000/api/v1/operations/run", { headers: h, data: { objective: "Find solar panels" } });
  expect(operation.ok()).toBeTruthy();

  const approvals = await request.get("http://127.0.0.1:8000/api/v1/approvals", { headers: h });
  expect(approvals.ok()).toBeTruthy();
  const approvalList = await approvals.json();
  if (approvalList.length > 0) {
    const approve = await request.post(`http://127.0.0.1:8000/api/v1/approvals/${approvalList[0].id}/approve`, { headers: h });
    expect(approve.ok()).toBeTruthy();
    expect((await approve.json()).status).toBe("approved");
  }

  const notifications = await request.get("http://127.0.0.1:8000/api/v1/notifications", { headers: h });
  expect(notifications.ok()).toBeTruthy();
  const notificationList = await notifications.json();
  expect(notificationList.length).toBeGreaterThan(0);
  const read = await request.post(`http://127.0.0.1:8000/api/v1/notifications/${notificationList[0].id}/read`, { headers: h });
  expect(read.ok()).toBeTruthy();
  expect((await read.json()).read).toBe(true);
});