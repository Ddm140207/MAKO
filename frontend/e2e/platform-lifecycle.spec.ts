import { test, expect } from "@playwright/test";

test("platform lifecycle via API", async ({ request }) => {
  const email = `platform${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "Platform", organization_name: "Platform Org" },
  });
  const token = (await reg.json()).access_token;
  const h = { Authorization: `Bearer ${token}` };

  const operation = await request.post("http://127.0.0.1:8000/api/v1/operations/run", { headers: h, data: { objective: "Find 200 solar panels" } });
  expect(operation.ok()).toBeTruthy();

  const supplier = await request.post("http://127.0.0.1:8000/api/v1/suppliers", { headers: h, data: { name: "Supplier", country: "CN" } });
  const supplierId = (await supplier.json()).id;
  const procurement = await request.post("http://127.0.0.1:8000/api/v1/procurement/requests", { headers: h, data: { title: "Panels", description: "d", quantity: 10 } });
  const requestId = (await procurement.json()).id;
  await request.post(`http://127.0.0.1:8000/api/v1/procurement/requests/${requestId}/offers`, { headers: h, data: { supplier_id: supplierId, price_usd: 100 } });
  const compare = await request.get(`http://127.0.0.1:8000/api/v1/procurement/requests/${requestId}/offers/compare`, { headers: h });
  expect(compare.ok()).toBeTruthy();

  const po = await request.post("http://127.0.0.1:8000/api/v1/procurement/purchase-orders", { headers: h, data: { supplier_id: supplierId, procurement_request_id: requestId, total_usd: 95 } });
  const poId = (await po.json()).id;
  await request.patch(`http://127.0.0.1:8000/api/v1/procurement/purchase-orders/${poId}/status`, { headers: h, data: { status: "sent" } });
  const settled = await request.post(`http://127.0.0.1:8000/api/v1/procurement/purchase-orders/${poId}/settle`, { headers: h, data: { amount_sol: 0 } });
  expect(settled.ok()).toBeTruthy();

  const plan = await request.post("http://127.0.0.1:8000/api/v1/subscriptions/plans", { headers: h, data: { name: "Free", price_usd: 0, features: { seats: 10 } } });
  const planId = (await plan.json()).id;
  const checkout = await request.post("http://127.0.0.1:8000/api/v1/subscriptions/checkout", { headers: h, data: { plan_id: planId, amount_usdc: 0 } });
  expect(checkout.ok()).toBeTruthy();

  const settings = await request.put("http://127.0.0.1:8000/api/v1/organization/settings", { headers: h, data: { settings: { theme: "dark" } } });
  expect(settings.ok()).toBeTruthy();

  const notifications = await request.get("http://127.0.0.1:8000/api/v1/notifications", { headers: h });
  expect(notifications.ok()).toBeTruthy();
  const notificationList = await notifications.json();
  if (notificationList.length > 0) {
    const read = await request.post(`http://127.0.0.1:8000/api/v1/notifications/${notificationList[0].id}/read`, { headers: h });
    expect(read.ok()).toBeTruthy();
  }

  const audit = await request.get("http://127.0.0.1:8000/api/v1/audit", { headers: h });
  expect(audit.ok()).toBeTruthy();
  expect((await audit.json()).length).toBeGreaterThan(0);
});