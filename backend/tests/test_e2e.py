import pytest
from app.core.events import broker


@pytest.mark.asyncio
async def test_event_broker_pubsub():
    q = await broker.subscribe("ws1")
    ev = await broker.publish("ws1", "task.created", {"task_id": "123"})
    got = await q.get()
    assert got["type"] == "task.created"
    assert got["id"] == ev["id"]
    await broker.unsubscribe("ws1", q)


@pytest.mark.asyncio
async def test_full_procurement_scenario(client):
    r = await client.post("/api/v1/auth/register", json={
        "email": "e2e@mako.ai", "password": "pass1234", "full_name": "E2E", "organization_name": "E2E Org"
    })
    assert r.status_code == 200
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    # seeded agents
    ag = await client.get("/api/v1/agents", headers=h)
    assert len(ag.json()) >= 8
    # run operation
    op = await client.post("/api/v1/operations/run", headers=h, json={
        "objective": "Need 200 industrial solar panels from Asian manufacturers, best total price including shipping to Costa Rica"
    })
    assert op.status_code == 200
    data = op.json()
    assert "operation_id" in data
    oid = data["operation_id"]
    # tasks created
    tasks = await client.get("/api/v1/tasks", headers=h)
    assert tasks.status_code == 200
    tlist = tasks.json()
    assert len(tlist) >= 6
    assert all(t["status"] in ("completed", "pending", "running", "approval_required") for t in tlist)
    # procurement request can be created
    pr = await client.post("/api/v1/procurement/requests", headers=h, json={
        "title": "Solar panels", "description": "200 units", "quantity": 200
    })
    assert pr.status_code == 200
    # treasury status
    st = await client.get("/api/v1/treasury/status", headers=h)
    assert st.status_code == 200
    # integrations not configured by default
    integ = await client.get("/api/v1/integrations/status", headers=h)
    assert integ.status_code == 200
    from app.core.config import get_settings
    assert integ.json()["firecrawl"]["configured"] is get_settings().firecrawl_configured


@pytest.mark.asyncio
async def test_configured_adapter_modes(monkeypatch):
    # Firecrawl configured mode with fake client
    from app.integrations.firecrawl import FirecrawlAdapter
    a = FirecrawlAdapter()
    monkeypatch.setattr(a.settings, "FIRECRAWL_API_KEY", "test-key")
    class FakeClient:
        def search(self, q, limit=5, timeout=30):
            return {"results": [{"title": "supplier", "url": "https://example.com"}]}
        def scrape(self, url, **kw):
            return {"markdown": "specs"}
    monkeypatch.setattr(a, "_client", lambda: FakeClient())
    r = a.search("solar")
    assert r["configured"] is True
    assert r["results"][0]["title"] == "supplier"
    assert r["results"][0]["url"] == "https://example.com"

    # ElevenLabs configured mode
    from app.integrations.elevenlabs import ElevenLabsAdapter
    el = ElevenLabsAdapter()
    monkeypatch.setattr(el.settings, "ELEVENLABS_API_KEY", "test-key")
    class FakeVoice:
        voice_id = "v1"; name = "Voice"
    class FakeResp:
        voices = [FakeVoice()]
    class FakeELClient:
        def __init__(self, api_key): pass
        @property
        def voices(self):
            class V:
                def get_all(self): return FakeResp()
            return V()
    monkeypatch.setattr("elevenlabs.client.ElevenLabs", FakeELClient)
    r2 = el.list_voices()
    assert r2["configured"] is True
    assert r2["voices"][0]["name"] == "Voice"

    # Solana configured signer + verify mock
    from app.integrations.solana import SolanaAdapter
    sol = SolanaAdapter()
    monkeypatch.setattr(sol.settings, "SOLANA_PRIVATE_KEY", "")
    st = sol.status()
    assert st["signer_configured"] is False