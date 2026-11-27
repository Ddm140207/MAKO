import base64, json, pytest

def decode(token):
    part = token.split(".")[1]
    part += "=" * (-len(part) % 4)
    return json.loads(base64.urlsafe_b64decode(part))


@pytest.mark.asyncio
async def test_task_tenant_isolation(client):
    r1 = await client.post("/api/v1/auth/register", json={"email": "a@mako.ai", "password": "pass1234", "full_name": "A", "organization_name": "Org A"})
    r2 = await client.post("/api/v1/auth/register", json={"email": "b@mako.ai", "password": "pass1234", "full_name": "B", "organization_name": "Org B"})
    t1 = r1.json()["access_token"]; t2 = r2.json()["access_token"]
    h1 = {"Authorization": f"Bearer {t1}"}; h2 = {"Authorization": f"Bearer {t2}"}
    # user1 creates operation/tasks
    op = await client.post("/api/v1/operations/run", headers=h1, json={"objective": "Find solar panels"})
    assert op.status_code == 200
    tasks = await client.get("/api/v1/tasks", headers=h1)
    task_id = tasks.json()[0]["id"]
    ws1 = decode(t1)["ws_id"]
    # user2 cannot read user1 task
    r = await client.get(f"/api/v1/tasks/{task_id}", headers=h2)
    assert r.status_code == 404
    # user2 task list excludes user1 task
    t2tasks = await client.get("/api/v1/tasks", headers=h2)
    assert all(t["id"] != task_id for t in t2tasks.json())
    # user2 cannot create task in user1 workspace
    r = await client.post("/api/v1/tasks", headers=h2, json={"workspace_id": ws1, "title": "x", "objective": "y"})
    assert r.status_code == 403


@pytest.mark.asyncio
async def test_approval_tenant_isolation(client):
    r1 = await client.post("/api/v1/auth/register", json={"email": "a2@mako.ai", "password": "pass1234", "full_name": "A2", "organization_name": "Org A2"})
    r2 = await client.post("/api/v1/auth/register", json={"email": "b2@mako.ai", "password": "pass1234", "full_name": "B2", "organization_name": "Org B2"})
    t1 = r1.json()["access_token"]; t2 = r2.json()["access_token"]
    h1 = {"Authorization": f"Bearer {t1}"}; h2 = {"Authorization": f"Bearer {t2}"}
    # create an approval by running operation (final task requires approval)
    await client.post("/api/v1/operations/run", headers=h1, json={"objective": "Find solar panels"})
    aps = await client.get("/api/v1/approvals", headers=h1)
    assert aps.status_code == 200
    if aps.json():
        aid = aps.json()[0]["id"]
        # user2 cannot approve
        r = await client.post(f"/api/v1/approvals/{aid}/approve", headers=h2)
        assert r.status_code == 404