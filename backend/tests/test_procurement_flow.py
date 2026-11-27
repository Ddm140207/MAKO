import pytest


@pytest.mark.asyncio
async def test_complete_procurement_flow(client):
    r = await client.post("/api/v1/auth/register", json={"email": "flow@mako.ai", "password": "pass1234", "full_name": "Flow", "organization_name": "Flow Org"})
    assert r.status_code == 200
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}

    # run autonomous operation
    op = await client.post("/api/v1/operations/run", headers=h, json={"objective": "Find 200 industrial solar panels"})
    assert op.status_code == 200
    assert "operation_id" in op.json()

    # supplier
    sup = await client.post("/api/v1/suppliers", headers=h, json={"name": "Acme Solar", "country": "CN", "website": "https://example.com"})
    assert sup.status_code == 200
    sid = sup.json()["id"]

    # procurement request
    pr = await client.post("/api/v1/procurement/requests", headers=h, json={"title": "Solar panels", "description": "200 units", "quantity": 200, "budget_usd": 100000})
    assert pr.status_code == 200
    rid = pr.json()["id"]

    # offer
    off = await client.post(f"/api/v1/procurement/requests/{rid}/offers", headers=h, json={"supplier_id": sid, "price_usd": 45000, "price_type": "quoted"})
    assert off.status_code == 200

    # negotiation
    neg = await client.post(f"/api/v1/procurement/requests/{rid}/negotiations", headers=h, json={"supplier_id": sid, "channel": "voice", "summary": "Negotiated 5% discount"})
    assert neg.status_code == 200

    # purchase order
    po = await client.post("/api/v1/procurement/purchase-orders", headers=h, json={"supplier_id": sid, "procurement_request_id": rid, "total_usd": 42750, "terms": "Net 30"})
    assert po.status_code == 200
    assert (await client.get("/api/v1/procurement/purchase-orders", headers=h)).status_code == 200

    # escrow + approval
    esc = await client.post("/api/v1/treasury/escrow", headers=h, json={"amount_usd": 42750, "counterparty": sid, "amount_sol": 0})
    assert esc.status_code == 200

    # approval created by operation final task
    aps = await client.get("/api/v1/approvals", headers=h)
    assert aps.status_code == 200
    if aps.json():
        aid = aps.json()[0]["id"]
        appr = await client.post(f"/api/v1/approvals/{aid}/approve", headers=h)
        assert appr.status_code == 200

    # audit trail
    audit = await client.get("/api/v1/audit", headers=h)
    assert audit.status_code == 200
    assert len(audit.json()) >= 1