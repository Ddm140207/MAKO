import pytest
from app.core.security import create_access_token


@pytest.mark.asyncio
async def test_viewer_cannot_create_task(client):
    r = await client.post("/api/v1/auth/register", json={"email": "owner@mako.ai", "password": "pass1234", "full_name": "Owner", "organization_name": "Org"})
    token = r.json()["access_token"]
    import base64, json
    part = token.split(".")[1] + "=" * (-len(token.split(".")[1]) % 4)
    payload = json.loads(base64.urlsafe_b64decode(part))
    viewer_token = create_access_token(payload["sub"], extra={"org_id": payload["org_id"], "ws_id": payload["ws_id"], "role": "viewer"})
    h = {"Authorization": f"Bearer {viewer_token}"}
    r2 = await client.post("/api/v1/tasks", headers=h, json={"workspace_id": payload["ws_id"], "title": "x", "objective": "y"})
    assert r2.status_code == 403