import pytest


@pytest.mark.asyncio
async def test_verify_payment_confirmed(client, monkeypatch):
    from app.api.v1 import subscriptions as sub_mod

    class FakeSol:
        async def verify_transaction(self, sig):
            return {"confirmed": True}

    monkeypatch.setattr(sub_mod, "SolanaAdapter", FakeSol)

    r = await client.post("/api/v1/auth/register", json={"email": "verifypaid@mako.ai", "password": "pass1234", "full_name": "VP", "organization_name": "VPOrg"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    plan = await client.post("/api/v1/subscriptions/plans", headers=h, json={"name": "Paid", "price_usd": 79})
    pid = plan.json()["id"]
    verify = await client.post("/api/v1/subscriptions/verify-payment", headers=h, json={"transaction_signature": "sig123", "plan_id": pid, "amount_usdc": 79})
    assert verify.status_code == 200
    body = verify.json()
    assert body["status"] == "active"
    assert body["payment_status"] == "confirmed"


@pytest.mark.asyncio
async def test_verify_payment_unconfirmed(client, monkeypatch):
    from app.api.v1 import subscriptions as sub_mod

    class FakeSol:
        async def verify_transaction(self, sig):
            return {"confirmed": False}

    monkeypatch.setattr(sub_mod, "SolanaAdapter", FakeSol)

    r = await client.post("/api/v1/auth/register", json={"email": "verifypend@mako.ai", "password": "pass1234", "full_name": "VP2", "organization_name": "VPOrg2"})
    token = r.json()["access_token"]
    h = {"Authorization": f"Bearer {token}"}
    plan = await client.post("/api/v1/subscriptions/plans", headers=h, json={"name": "Paid2", "price_usd": 79})
    pid = plan.json()["id"]
    verify = await client.post("/api/v1/subscriptions/verify-payment", headers=h, json={"transaction_signature": "sig123", "plan_id": pid, "amount_usdc": 79})
    assert verify.status_code == 200
    assert verify.json()["status"] == "pending_payment"