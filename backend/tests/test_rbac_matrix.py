import base64, json, pytest
from app.core.security import create_access_token


def token_for(payload, role="viewer"):
    return create_access_token(payload["sub"], extra={"org_id": payload["org_id"], "ws_id": payload["ws_id"], "role": role})


@pytest.mark.asyncio
async def test_rbac_matrix_viewer_blocked(client):
    r = await client.post("/api/v1/auth/register", json={"email": "rbac@mako.ai", "password": "pass1234", "full_name": "RBAC", "organization_name": "RBAC Org"})
    base_token = r.json()["access_token"]
    part = base_token.split(".")[1] + "=" * (-len(base_token.split(".")[1]) % 4)
    payload = json.loads(base64.urlsafe_b64decode(part))
    vt = token_for(payload, "viewer")
    h = {"Authorization": f"Bearer {vt}"}
    dummy = "00000000-0000-0000-0000-000000000000"

    cases = [
        ("post", "/api/v1/tasks", {"workspace_id": payload["ws_id"], "title": "x", "objective": "y"}),
        ("patch", f"/api/v1/tasks/{dummy}/status", {"status": "completed"}),
        ("post", "/api/v1/operations/run", {"objective": "x"}),
        ("post", "/api/v1/agents", {"name": "a", "role": "research"}),
        ("post", "/api/v1/suppliers", {"name": "s"}),
        ("patch", f"/api/v1/suppliers/{dummy}/qualify", {"verified": True}),
        ("post", "/api/v1/procurement/requests", {"title": "p", "description": "d", "quantity": 1}),
        ("post", f"/api/v1/procurement/requests/{dummy}/offers", {"supplier_id": dummy, "price_usd": 1}),
        ("post", f"/api/v1/procurement/requests/{dummy}/negotiations", {"channel": "voice"}),
        ("post", "/api/v1/procurement/purchase-orders", {"total_usd": 1}),
        ("patch", f"/api/v1/procurement/requests/{dummy}/status", {"status": "sourcing"}),
        ("patch", f"/api/v1/procurement/negotiations/{dummy}/status", {"status": "completed"}),
        ("patch", f"/api/v1/procurement/purchase-orders/{dummy}/status", {"status": "sent"}),
        ("post", f"/api/v1/procurement/purchase-orders/{dummy}/settle", {}),
        ("post", "/api/v1/calls", {"to_number": "+1"}),
        ("post", "/api/v1/treasury/wallets", {"label": "w", "address": "a"}),
        ("post", "/api/v1/treasury/transfer", {"to_address": "a", "amount_usd": 1}),
        ("post", "/api/v1/treasury/escrow", {"amount_usd": 1}),
        ("post", f"/api/v1/treasury/escrow/{dummy}/release", {}),
        ("put", "/api/v1/treasury/policy", {"monthly_budget_usd": 1}),
        ("post", "/api/v1/members/invite", {"email": "x@mako.ai"}),
        ("post", "/api/v1/integrations/firecrawl/search", {"query": "x"}),
        ("post", "/api/v1/integrations/firecrawl/scrape", {"url": "https://example.com"}),
        ("post", "/api/v1/integrations/elevenlabs/tts", {"text": "x"}),
        ("post", "/api/v1/integrations/storage/save", {"filename": "f", "content_base64": ""}),
        ("post", f"/api/v1/approvals/{dummy}/approve", {}),
        ("post", f"/api/v1/approvals/{dummy}/reject", {}),
        ("post", f"/api/v1/notifications/{dummy}/read", {}),
    ]
    for method, path, body in cases:
        fn = getattr(client, method)
        r = await fn(path, headers=h, json=body)
        assert r.status_code == 403, f"{method.upper()} {path} expected 403 got {r.status_code}"