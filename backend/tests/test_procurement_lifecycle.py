import pytest


@pytest.mark.asyncio
async def test_procurement_lifecycle(client):
    r = await client.post("/api/v1/auth/register", json={"email": "lc@mako.ai", "password": "pass1234", "full_name": "LC", "organization_name": "LC Org"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}

    sup = await client.post("/api/v1/suppliers", headers=h, json={"name": "Supplier", "country": "CN"})
    sid = sup.json()["id"]
    pr = await client.post("/api/v1/procurement/requests", headers=h, json={"title": "Panels", "description": "d", "quantity": 10})
    rid = pr.json()["id"]
    await client.post(f"/api/v1/procurement/requests/{rid}/offers", headers=h, json={"supplier_id": sid, "price_usd": 100})
    cmp = await client.get(f"/api/v1/procurement/requests/{rid}/offers/compare", headers=h)
    assert cmp.status_code == 200
    assert cmp.json()["best_offer_id"] is not None

    neg = await client.post(f"/api/v1/procurement/requests/{rid}/negotiations", headers=h, json={"supplier_id": sid})
    nid = neg.json()["id"]
    ns = await client.patch(f"/api/v1/procurement/negotiations/{nid}/status", headers=h, json={"status": "completed"})
    assert ns.status_code == 200
    assert ns.json()["status"] == "completed"

    rs = await client.patch(f"/api/v1/procurement/requests/{rid}/status", headers=h, json={"status": "sourcing"})
    assert rs.status_code == 200

    po = await client.post("/api/v1/procurement/purchase-orders", headers=h, json={"supplier_id": sid, "procurement_request_id": rid, "total_usd": 95})
    pid = po.json()["id"]
    ps = await client.patch(f"/api/v1/procurement/purchase-orders/{pid}/status", headers=h, json={"status": "sent"})
    assert ps.status_code == 200
    assert ps.json()["status"] == "sent"

    settle = await client.post(f"/api/v1/procurement/purchase-orders/{pid}/settle", headers=h, json={"amount_sol": 0})
    assert settle.status_code == 200
    assert settle.json()["status"] == "approval_required"
    assert "escrow_id" in settle.json()