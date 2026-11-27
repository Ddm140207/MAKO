import { test, expect } from "@playwright/test";

test("procurement lifecycle via API", async ({ request }) => {
  const email = `lifecycle${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "LC", organization_name: "LC Org" },
  });
  const token = (await reg.json()).access_token;
  const h = { Authorization: `Bearer ${token}` };

  const supplier = await request.post("http://127.0.0.1:8000/api/v1/suppliers", { headers: h, data: { name: "Supplier", country: "CN" } });
  const supplierId = (await supplier.json()).id;
  const req = await request.post("http://127.0.0.1:8000/api/v1/procurement/requests", { headers: h, data: { title: "Panels", description: "d", quantity: 10 } });
  const requestId = (await req.json()).id;
  await request.post(`http://127.0.0.1:8000/api/v1/procurement/requests/${requestId}/offers`, { headers: h, data: { supplier_id: supplierId, price_usd: 100 } });
  const compare = await request.get(`http://127.0.0.1:8000/api/v1/procurement/requests/${requestId}/offers/compare`, { headers: h });
  expect(compare.ok()).toBeTruthy();
  const neg = await request.post(`http://127.0.0.1:8000/api/v1/procurement/requests/${requestId}/negotiations`, { headers: h, data: { supplier_id: supplierId } });
  const negotiationId = (await neg.json()).id;
  await request.patch(`http://127.0.0.1:8000/api/v1/procurement/negotiations/${negotiationId}/status`, { headers: h, data: { status: "completed" } });
  await request.patch(`http://127.0.0.1:8000/api/v1/procurement/requests/${requestId}/status`, { headers: h, data: { status: "sourcing" } });
  const po = await request.post("http://127.0.0.1:8000/api/v1/procurement/purchase-orders", { headers: h, data: { supplier_id: supplierId, procurement_request_id: requestId, total_usd: 95 } });
  const poId = (await po.json()).id;
  await request.patch(`http://127.0.0.1:8000/api/v1/procurement/purchase-orders/${poId}/status`, { headers: h, data: { status: "sent" } });
  const settle = await request.post(`http://127.0.0.1:8000/api/v1/procurement/purchase-orders/${poId}/settle`, { headers: h, data: { amount_sol: 0 } });
  expect(settle.ok()).toBeTruthy();
  const settled = await settle.json();
  expect(settled.status).toBe("confirmed");
  expect(settled.escrow_id).toBeTruthy();
});