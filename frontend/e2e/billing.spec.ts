import { test, expect } from "@playwright/test";

test("billing lifecycle via API", async ({ request }) => {
  const email = `billing${Date.now()}@mako.ai`;
  const reg = await request.post("http://127.0.0.1:8000/api/v1/auth/register", {
    data: { email, password: "pass1234", full_name: "Billing", organization_name: "Billing Org" },
  });
  const token = (await reg.json()).access_token;
  const h = { Authorization: `Bearer ${token}` };

  const plans = await request.get("http://127.0.0.1:8000/api/v1/subscriptions/plans", { headers: h });
  expect(plans.ok()).toBeTruthy();
  const planList = await plans.json();
  if (planList.length === 0) {
    const created = await request.post("http://127.0.0.1:8000/api/v1/subscriptions/plans", { headers: h, data: { name: "Free", price_usd: 0, features: { seats: 10 } } });
    expect(created.ok()).toBeTruthy();
  }
  const plans2 = await request.get("http://127.0.0.1:8000/api/v1/subscriptions/plans", { headers: h });
  const freePlanId = (await plans2.json())[0].id;
  const freeCheckout = await request.post("http://127.0.0.1:8000/api/v1/subscriptions/checkout", { headers: h, data: { plan_id: freePlanId, amount_usdc: 0 } });
  expect(freeCheckout.ok()).toBeTruthy();
  const freeBody = await freeCheckout.json();
  expect(freeBody.status).toBe("active");
  expect(freeBody.transaction_id).toBeTruthy();

  const paidPlan = await request.post("http://127.0.0.1:8000/api/v1/subscriptions/plans", { headers: h, data: { name: "Paid", price_usd: 79, features: { seats: 25 } } });
  const paidPlanId = (await paidPlan.json()).id;
  const paidCheckout = await request.post("http://127.0.0.1:8000/api/v1/subscriptions/checkout", { headers: h, data: { plan_id: paidPlanId, amount_usdc: 79 } });
  expect(paidCheckout.ok()).toBeTruthy();
  expect((await paidCheckout.json()).status).toBe("pending_payment");
});