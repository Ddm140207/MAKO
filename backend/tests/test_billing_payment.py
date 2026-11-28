import pytest


@pytest.mark.asyncio
async def test_billing_free_plan_activates(client, monkeypatch):
    r = await client.post("/api/v1/auth/register", json={"email": "billfree@mako.ai", "password": "pass1234", "full_name": "BF", "organization_name": "BFOrg"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    plan = await client.post("/api/v1/subscriptions/plans", headers=h, json={"name": "Free", "price_usd": 0})
    pid = plan.json()["id"]
    checkout = await client.post("/api/v1/subscriptions/checkout", headers=h, json={"plan_id": pid, "amount_usdc": 0})
    assert checkout.status_code == 200
    assert checkout.json()["status"] == "active"


@pytest.mark.asyncio
async def test_billing_paid_confirmed_activates(client, monkeypatch):
    from app.api.v1 import subscriptions as sub_mod
    from app.core.config import get_settings
    settings = get_settings()
    monkeypatch.setattr(settings, "MAKO_BILLING_WALLET", "billingaddr")
    monkeypatch.setattr(settings, "SOLANA_PRIVATE_KEY", "secret")

    class FakeSol:
        def __init__(self): self.settings = settings
        @property
        def configured_signer(self): return True
        async def transfer_usdc(self, to, amount):
            return {"ok": True, "signature": "sig123"}
        async def verify_transaction(self, sig):
            return {"confirmed": True}

    monkeypatch.setattr(sub_mod, "SolanaAdapter", FakeSol)
    monkeypatch.setattr("app.integrations.solana.SolanaAdapter", FakeSol)

    r = await client.post("/api/v1/auth/register", json={"email": "billpaid@mako.ai", "password": "pass1234", "full_name": "BP", "organization_name": "BPOrg"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    plan = await client.post("/api/v1/subscriptions/plans", headers=h, json={"name": "Paid", "price_usd": 79})
    pid = plan.json()["id"]
    checkout = await client.post("/api/v1/subscriptions/checkout", headers=h, json={"plan_id": pid, "amount_usdc": 79})
    assert checkout.status_code == 200
    body = checkout.json()
    assert body["status"] == "active"
    assert body["payment_status"] == "confirmed"


@pytest.mark.asyncio
async def test_billing_paid_unconfirmed_pending(client, monkeypatch):
    from app.api.v1 import subscriptions as sub_mod
    from app.core.config import get_settings
    settings = get_settings()
    monkeypatch.setattr(settings, "MAKO_BILLING_WALLET", "billingaddr")
    monkeypatch.setattr(settings, "SOLANA_PRIVATE_KEY", "secret")

    class FakeSol:
        def __init__(self): self.settings = settings
        @property
        def configured_signer(self): return True
        async def transfer_usdc(self, to, amount):
            return {"ok": True, "signature": "sig123"}
        async def verify_transaction(self, sig):
            return {"confirmed": False}

    monkeypatch.setattr(sub_mod, "SolanaAdapter", FakeSol)
    monkeypatch.setattr("app.integrations.solana.SolanaAdapter", FakeSol)

    r = await client.post("/api/v1/auth/register", json={"email": "billpend@mako.ai", "password": "pass1234", "full_name": "BPe", "organization_name": "BPEOrg"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    plan = await client.post("/api/v1/subscriptions/plans", headers=h, json={"name": "Paid2", "price_usd": 79})
    pid = plan.json()["id"]
    checkout = await client.post("/api/v1/subscriptions/checkout", headers=h, json={"plan_id": pid, "amount_usdc": 79})
    assert checkout.status_code == 200
    body = checkout.json()
    assert body["status"] == "pending_payment"
    assert body["payment_status"] == "submitted"


@pytest.mark.asyncio
async def test_billing_checkout_configured_payment(client, monkeypatch):
    from app.api.v1 import subscriptions as sub_mod
    from app.core.config import get_settings
    settings = get_settings()
    monkeypatch.setattr(settings, "MAKO_BILLING_WALLET", "billingaddr")
    monkeypatch.setattr(settings, "SOLANA_PRIVATE_KEY", "secret")

    class FakeSol:
        def __init__(self): self.settings = settings
        @property
        def configured_signer(self): return True
        async def transfer_usdc(self, to, amount):
            return {"ok": True, "signature": "sigcheckout"}
        async def verify_transaction(self, sig):
            return {"confirmed": True}

    monkeypatch.setattr(sub_mod, "SolanaAdapter", FakeSol)
    monkeypatch.setattr("app.integrations.solana.SolanaAdapter", FakeSol)

    r = await client.post("/api/v1/auth/register", json={"email": "billcheckout@mako.ai", "password": "pass1234", "full_name": "BC", "organization_name": "BCOrg"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    plan = await client.post("/api/v1/subscriptions/plans", headers=h, json={"name": "PaidCheckout", "price_usd": 79})
    pid = plan.json()["id"]
    checkout = await client.post("/api/v1/subscriptions/checkout", headers=h, json={"plan_id": pid, "amount_usdc": 79})
    assert checkout.status_code == 200
    body = checkout.json()
    assert body["status"] == "active"
    assert body["payment_status"] == "confirmed"