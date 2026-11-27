import base64, json, pytest

def decode(token):
    part = token.split(".")[1] + "=" * (-len(token.split(".")[1]) % 4)
    return json.loads(base64.urlsafe_b64decode(part))

@pytest.mark.asyncio
async def test_cross_tenant_resource_access(client):
    r1 = await client.post("/api/v1/auth/register", json={"email": "r1@mako.ai", "password": "pass1234", "full_name": "R1", "organization_name": "Org R1"})
    r2 = await client.post("/api/v1/auth/register", json={"email": "r2@mako.ai", "password": "pass1234", "full_name": "R2", "organization_name": "Org R2"})
    h1 = {"Authorization": f"Bearer {r1.json()['access_token']}"}
    h2 = {"Authorization": f"Bearer {r2.json()['access_token']}"}

    # supplier
    s = await client.post("/api/v1/suppliers", headers=h1, json={"name": "S"})
    sid = s.json()["id"]
    assert (await client.get(f"/api/v1/suppliers/{sid}", headers=h2)).status_code == 404

    # agent
    a = await client.post("/api/v1/agents", headers=h1, json={"name": "A", "role": "research"})
    aid = a.json()["id"]
    assert (await client.get(f"/api/v1/agents/{aid}", headers=h2)).status_code == 404

    # operation
    op = await client.post("/api/v1/operations/run", headers=h1, json={"objective": "Find panels"})
    oid = op.json()["operation_id"]
    assert (await client.get(f"/api/v1/operations/{oid}", headers=h2)).status_code == 404

    # call
    c = await client.post("/api/v1/calls", headers=h1, json={"to_number": "+123"})
    cid = c.json()["id"]
    assert (await client.get(f"/api/v1/calls/{cid}", headers=h2)).status_code == 404

    # wallet
    w = await client.post("/api/v1/treasury/wallets", headers=h1, json={"label": "W", "address": "addr"})
    wid = w.json()["id"]
    assert (await client.get(f"/api/v1/treasury/wallets/{wid}", headers=h2)).status_code == 404

    # procurement request + PO
    pr = await client.post("/api/v1/procurement/requests", headers=h1, json={"title": "P", "description": "d", "quantity": 1})
    rid = pr.json()["id"]
    assert (await client.get(f"/api/v1/procurement/requests/{rid}", headers=h2)).status_code == 404
    po = await client.post("/api/v1/procurement/purchase-orders", headers=h1, json={"total_usd": 10})
    pid = po.json()["id"]
    assert (await client.get(f"/api/v1/procurement/purchase-orders/{pid}", headers=h2)).status_code == 404

    # notification (create via direct? list only; skip if none)
    # treasury transaction none for get test
    # approvals maybe none