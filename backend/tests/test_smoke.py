import pytest

@pytest.mark.asyncio
async def test_health(client):
    r = await client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

@pytest.mark.asyncio
async def test_register_login_and_operation(client):
    r = await client.post("/api/v1/auth/register", json={
        "email": "t@mako.ai", "password": "pass1234", "full_name": "T", "organization_name": "Org"
    })
    assert r.status_code == 200
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    r2 = await client.get("/api/v1/auth/me", headers=h)
    assert r2.status_code == 200
    # integrations status
    r3 = await client.get("/api/v1/integrations/status", headers=h)
    assert r3.status_code == 200
    assert "firecrawl" in r3.json()
    # run operation
    r4 = await client.post("/api/v1/operations/run", headers=h, json={"objective": "Find solar panels"})
    assert r4.status_code == 200
    assert "operation_id" in r4.json()
    # tasks listed
    r5 = await client.get("/api/v1/tasks", headers=h)
    assert r5.status_code == 200
    assert len(r5.json()) >= 1

@pytest.mark.asyncio
async def test_tools_list(client):
    r = await client.post("/api/v1/auth/register", json={
        "email": "t2@mako.ai", "password": "pass1234", "full_name": "T2", "organization_name": "Org2"
    })
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    r2 = await client.get("/api/v1/integrations/tools", headers=h)
    assert r2.status_code == 200
    names = [t["name"] for t in r2.json()]
    assert "firecrawl.search" in names
    assert "solana.verify_tx" in names