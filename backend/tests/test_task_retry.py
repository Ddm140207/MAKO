import base64, json, pytest


@pytest.mark.asyncio
async def test_task_retry(client):
    r = await client.post("/api/v1/auth/register", json={"email": "retry@mako.ai", "password": "pass1234", "full_name": "Retry", "organization_name": "Retry Org"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    part = token.split(".")[1] + "=" * (-len(token.split(".")[1]) % 4)
    ws = json.loads(base64.urlsafe_b64decode(part))["ws_id"]
    task = await client.post("/api/v1/tasks", headers=h, json={"workspace_id": ws, "title": "t", "objective": "o"})
    tid = task.json()["id"]
    await client.patch(f"/api/v1/tasks/{tid}/status", headers=h, json={"status": "failed", "error": "boom"})
    retried = await client.post(f"/api/v1/tasks/{tid}/retry", headers=h)
    assert retried.status_code == 200
    assert retried.json()["status"] == "completed"
    assert retried.json()["retry_count"] == 1