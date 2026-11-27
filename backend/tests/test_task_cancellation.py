import base64, json, pytest


@pytest.mark.asyncio
async def test_task_cancellation(client):
    r = await client.post("/api/v1/auth/register", json={"email": "cancel@mako.ai", "password": "pass1234", "full_name": "Cancel", "organization_name": "Cancel Org"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    part = token.split(".")[1] + "=" * (-len(token.split(".")[1]) % 4)
    ws = json.loads(base64.urlsafe_b64decode(part))["ws_id"]
    task = await client.post("/api/v1/tasks", headers=h, json={"workspace_id": ws, "title": "t", "objective": "o"})
    tid = task.json()["id"]
    canceled = await client.post(f"/api/v1/tasks/{tid}/cancel", headers=h)
    assert canceled.status_code == 200
    assert canceled.json()["status"] == "cancelled"