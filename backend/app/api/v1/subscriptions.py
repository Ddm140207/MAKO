from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.config import get_settings
from app.models.subscriptions import SubscriptionPlan, OrganizationSubscription
from app.models.financial import Transaction, TxStatus
from app.services.audit import record_audit
from app.services.notifications import notify
from app.integrations.solana import SolanaAdapter
from sqlalchemy import select

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


class PlanCreate(BaseModel):
    name: str
    price_usd: float = 0
    features: dict = {}


@router.get("/plans")
async def list_plans(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.is_active == True))
    return [{"id": str(p.id), "name": p.name, "price_usd": p.price_usd, "features": p.features} for p in res.scalars().all()]


@router.post("/plans")
async def create_plan(req: PlanCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    plan = SubscriptionPlan(name=req.name, price_usd=req.price_usd, features=req.features)
    db.add(plan)
    await db.commit()
    await db.refresh(plan)
    return {"id": str(plan.id)}


@router.get("/current")
async def current_subscription(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    res = await db.execute(select(OrganizationSubscription).where(OrganizationSubscription.organization_id == UUID(org_id)))
    sub = res.scalar_one_or_none()
    if not sub:
        return None
    plan = await db.get(SubscriptionPlan, sub.plan_id) if sub.plan_id else None
    return {"id": str(sub.id), "status": sub.status, "plan": ({"id": str(plan.id), "name": plan.name, "price_usd": plan.price_usd} if plan else None)}


@router.post("/subscribe")
async def subscribe(plan_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    res = await db.execute(select(OrganizationSubscription).where(OrganizationSubscription.organization_id == UUID(org_id)))
    sub = res.scalar_one_or_none()
    if not sub:
        sub = OrganizationSubscription(organization_id=UUID(org_id), plan_id=plan_id)
        db.add(sub)
    else:
        sub.plan_id = plan_id
        sub.status = "active"
    await db.commit()
    await db.refresh(sub)
    return {"id": str(sub.id), "status": sub.status}


class CheckoutRequest(BaseModel):
    plan_id: UUID
    amount_usdc: float = 0.0
    amount_sol: float = 0.0
    idempotency_key: str | None = None


@router.post("/checkout")
async def checkout(req: CheckoutRequest, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    settings = get_settings()
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    wuuid = UUID(org_id)
    plan = await db.get(SubscriptionPlan, req.plan_id)
    if not plan or not plan.is_active:
        raise HTTPException(404, "plan not found")
    if req.idempotency_key:
        res = await db.execute(select(Transaction).where(Transaction.workspace_id == wuuid))
        for t in res.scalars().all():
            if (t.metadata_ or {}).get("idempotency_key") == req.idempotency_key:
                return {"id": str(t.id), "status": t.status.value, "idempotent": True}
    sol = SolanaAdapter()
    billing_wallet = (settings.MAKO_BILLING_WALLET or settings.MAKO_TREASURY_WALLET).strip()
    payment_required = req.amount_usdc > 0 or req.amount_sol > 0
    if req.amount_usdc > 0 and billing_wallet and sol.configured_signer:
        exec_res = await sol.transfer_usdc(billing_wallet, req.amount_usdc)
        status = TxStatus.submitted if exec_res.get("ok") else TxStatus.failed
        sig = exec_res.get("signature")
        if sig:
            v = await sol.verify_transaction(sig)
            if v.get("confirmed"):
                status = TxStatus.confirmed
        if not exec_res.get("ok"):
            await db.rollback()
            raise HTTPException(400, "payment failed")
    elif req.amount_sol > 0 and billing_wallet and sol.configured_signer:
        exec_res = await sol.transfer_sol(billing_wallet, req.amount_sol)
        status = TxStatus.submitted if exec_res.get("ok") else TxStatus.failed
        sig = exec_res.get("signature")
        if sig:
            v = await sol.verify_transaction(sig)
            if v.get("confirmed"):
                status = TxStatus.confirmed
        if not exec_res.get("ok"):
            await db.rollback()
            raise HTTPException(400, "payment failed")
    elif payment_required and (not billing_wallet or not sol.configured_signer):
        exec_res = {"ok": False, "skipped": True, "error": "Solana billing is not configured"}
        status = TxStatus.pending
        sig = None
        subscription_status = "pending_payment"
    else:
        exec_res = {"ok": True, "skipped": True}
        status = TxStatus.confirmed
        sig = None
    tx = Transaction(workspace_id=wuuid, kind="subscription", amount_usd=plan.price_usd, currency="USDC", status=status, counterparty="subscription", signature=sig, metadata_={"plan_id": str(plan.id), "idempotency_key": req.idempotency_key, "exec": exec_res})
    db.add(tx)
    await db.flush()

    if not payment_required:
        subscription_status = "active"
    elif billing_wallet and sol.configured_signer:
        subscription_status = "active" if status == TxStatus.confirmed else "pending_payment"
    else:
        subscription_status = "pending_payment"

    res = await db.execute(select(OrganizationSubscription).where(OrganizationSubscription.organization_id == wuuid))
    sub = res.scalar_one_or_none()
    if not sub:
        sub = OrganizationSubscription(organization_id=wuuid, plan_id=plan.id, status=subscription_status)
        db.add(sub)
    else:
        sub.plan_id = plan.id
        sub.status = subscription_status
    await db.commit()
    await db.refresh(tx)
    await db.refresh(sub)
    await record_audit(db, wuuid, payload.get("sub", "system"), "subscription.checkout", str(sub.id), {"plan": plan.name, "transaction_id": str(tx.id)})
    await notify(db, wuuid, "billing", "Subscription activated", f"{plan.name} plan activated")
    return {"subscription_id": str(sub.id), "transaction_id": str(tx.id), "status": sub.status, "payment_status": tx.status.value}


class VerifyPaymentRequest(BaseModel):
    transaction_signature: str
    plan_id: UUID
    amount_usdc: float = 0.0


@router.post("/verify-payment")
async def verify_payment(req: VerifyPaymentRequest, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    wuuid = UUID(org_id)
    plan = await db.get(SubscriptionPlan, req.plan_id)
    if not plan or not plan.is_active:
        raise HTTPException(404, "plan not found")

    sol = SolanaAdapter()
    verification = await sol.verify_transaction(req.transaction_signature)
    if not verification.get("confirmed"):
        return {"status": "pending_payment", "verification": verification}

    # Idempotency by signature
    res = await db.execute(select(Transaction).where(Transaction.workspace_id == wuuid, Transaction.signature == req.transaction_signature))
    tx = res.scalar_one_or_none()
    if not tx:
        tx = Transaction(workspace_id=wuuid, kind="subscription", amount_usd=req.amount_usdc or plan.price_usd, currency="USDC", status=TxStatus.confirmed, counterparty="subscription", signature=req.transaction_signature, metadata_={"plan_id": str(plan.id), "verified": True})
        db.add(tx)
        await db.flush()

    res = await db.execute(select(OrganizationSubscription).where(OrganizationSubscription.organization_id == wuuid))
    sub = res.scalar_one_or_none()
    if not sub:
        sub = OrganizationSubscription(organization_id=wuuid, plan_id=plan.id, status="active")
        db.add(sub)
    else:
        sub.plan_id = plan.id
        sub.status = "active"
    await db.commit()
    await db.refresh(sub)
    if tx:
        await db.refresh(tx)
    await record_audit(db, wuuid, payload.get("sub", "system"), "subscription.verified", str(sub.id), {"transaction_signature": req.transaction_signature})
    await notify(db, wuuid, "billing", "Subscription activated", f"{plan.name} plan activated after payment verification")
    return {"subscription_id": str(sub.id), "transaction_id": (str(tx.id) if tx else None), "status": sub.status, "payment_status": "confirmed"}

@router.post("/cancel")
async def cancel_subscription(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    wuuid = UUID(org_id)
    res = await db.execute(select(OrganizationSubscription).where(OrganizationSubscription.organization_id == wuuid))
    sub = res.scalar_one_or_none()
    if not sub:
        raise HTTPException(404, "subscription not found")
    sub.status = "cancelled"
    await db.commit()
    await db.refresh(sub)
    await record_audit(db, wuuid, payload.get("sub", "system"), "subscription.cancelled", str(sub.id), {})
    await notify(db, wuuid, "billing", "Subscription cancelled", "Subscription has been cancelled")
    return {"id": str(sub.id), "status": sub.status}