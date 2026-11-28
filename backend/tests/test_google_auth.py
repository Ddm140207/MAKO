import pytest
from unittest.mock import patch
from app.core.config import get_settings


@pytest.fixture
def google_on(monkeypatch):
    monkeypatch.setattr(get_settings(), "GOOGLE_CLIENT_ID", "test-client-id")


async def test_google_not_configured(client):
    r = await client.post("/api/v1/auth/google", json={"credential": "x"})
    assert r.status_code == 503


async def test_google_invalid_token(client, google_on):
    r = await client.post("/api/v1/auth/google", json={"credential": "garbage"})
    assert r.status_code == 401


async def test_google_creates_then_reuses_user(client, google_on):
    info = {"email": "Ana@Example.com", "email_verified": True, "name": "Ana"}
    with patch("google.oauth2.id_token.verify_oauth2_token", return_value=info):
        r1 = await client.post("/api/v1/auth/google", json={"credential": "ok"})
        r2 = await client.post("/api/v1/auth/google", json={"credential": "ok"})
    assert r1.status_code == 200 and r2.status_code == 200
    h = {"Authorization": "Bearer " + r2.json()["access_token"]}
    me = await client.get("/api/v1/auth/me", headers=h)
    assert me.json()["email"] == "ana@example.com"
    agents = await client.get("/api/v1/agents", headers=h)
    assert len(agents.json()) == 8


async def test_google_unverified_email_rejected(client, google_on):
    info = {"email": "a@b.com", "email_verified": False}
    with patch("google.oauth2.id_token.verify_oauth2_token", return_value=info):
        r = await client.post("/api/v1/auth/google", json={"credential": "ok"})
    assert r.status_code == 401
