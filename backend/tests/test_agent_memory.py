import base64, json, pytest


@pytest.mark.asyncio
async def test_agent_memory(client):
    r = await client.post("/api/v1/auth/register", json={"email": "mem@mako.ai", "password": "pass1234", "full_name": "Mem", "organization_name": "Mem Org"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    part = token.split(".")[1] + "=" * (-len(token.split(".")[1]) % 4)
    ws = json.loads(base64.urlsafe_b64decode(part))["ws_id"]
    # agent config not required for memory
    up = await client.post("/api/v1/agents/Research Agent/memory", headers=h, json={"key": "preference", "value": {"tone": "concise"}})
    assert up.status_code == 200
    listed = await client.get("/api/v1/agents/Research Agent/memory", headers=h)
    assert listed.status_code == 200
    assert any(m["key"] == "preference" for m in listed.json())
    deleted = await client.delete("/api/v1/agents/Research Agent/memory/preference", headers=h)
    assert deleted.status_code == 200