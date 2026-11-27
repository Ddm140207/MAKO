import pytest


@pytest.mark.asyncio
async def test_knowledge_sync_and_search(client):
    r = await client.post("/api/v1/auth/register", json={"email": "kb@mako.ai", "password": "pass1234", "full_name": "KB", "organization_name": "KB Org"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}

    await client.post("/api/v1/suppliers", headers=h, json={"name": "Acme Solar", "country": "CN", "website": "https://acme.example"})
    await client.post("/api/v1/procurement/requests", headers=h, json={"title": "Solar Panels", "description": "200 industrial panels", "quantity": 200, "budget_usd": 100000, "destination": "Costa Rica"})

    sync = await client.post("/api/v1/knowledge/sync", headers=h)
    assert sync.status_code == 200
    assert sync.json()["synced"] >= 2

    docs = await client.get("/api/v1/knowledge", headers=h)
    assert docs.status_code == 200
    assert len(docs.json()) >= 2

    search = await client.get("/api/v1/knowledge/search?q=solar", headers=h)
    assert search.status_code == 200
    assert len(search.json()["results"]) >= 1

    manual = await client.post("/api/v1/knowledge", headers=h, json={"title": "Preferred Incoterm", "content": "We prefer FOB for Asian suppliers.", "category": "policy", "tags": ["incoterm", "policy"]})
    assert manual.status_code == 200