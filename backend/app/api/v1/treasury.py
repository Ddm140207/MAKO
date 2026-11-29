from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timezone, timedelta
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.models.financial import Wallet, Transaction, SpendingPolicy, TxStatus, Escrow
from app.integrations.solana import SolanaAdapter
from app.services.audit import record_audit
from app.services.notifications import notify
from sqlalchemy import select

router = APIRouter(prefix="/treasury", tags=["treasury"])
sol = SolanaAdapter()


@router.get("/status")
async def status():
    return sol.status()


@router.get("/wallets")
async def list_wallets(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(Wallet).where(Wallet.workspace_id == UUID(ws)))
    out = []
    for w in res.scalars().all():
        bal = await sol.get_usdc_balance(w.address) if w.chain == "solana" else {"ok": False}
        out.append({"id": str(w.id), "label": w.label, "address": w.address, "chain": w.chain, "is_treasury": w.is_treasury, "usdc": bal.get("usdc")})
    return out


class WalletCreate(BaseModel):
    label: str
    address: str
    is_treasury: bool = False


@router.post("/wallets")
async def create_wallet(req: WalletCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    w = Wallet(workspace_id=UUID(ws), label=req.label, address=req.address, is_treasury=req.is_treasury)
    db.add(w)
    await db.commit()
    await db.refresh(w)
    return {"id": str(w.id)}


@router.get("/balance/{address}")
async def balance(address: str):
    return await sol.get_usdc_balance(address)


@router.get("/sol-balance/{address}")
async def sol_balance(address: str):
    return await sol.get_balance_sol(address)


@router.post("/verify/{signature}")
async def verify(signature: str):
    return await sol.verify_transaction(signature)


@router.get("/wallets/{wallet_id}")
async def get_wallet(wallet_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    w = await owned(db, Wallet, wallet_id, ws)
    return {"id": str(w.id), "label": w.label, "address": w.address, "chain": w.chain, "is_treasury": w.is_treasury}

@router.get("/transactions/{transaction_id}")
async def get_transaction(transaction_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    t = await owned(db, Transaction, transaction_id, ws)
    return {"id": str(t.id), "kind": t.kind, "amount_usd": t.amount_usd, "currency": t.currency, "status": t.status.value, "signature": t.signature}

@router.get("/transactions")
async def list_transactions(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(Transaction).where(Transaction.workspace_id == UUID(ws)).order_by(Transaction.created_at.desc()))
    return [{"id": str(t.id), "kind": t.kind, "amount_usd": t.amount_usd, "currency": t.currency, "status": t.status.value, "signature": t.signature, "created_at": t.created_at.isoformat()} for t in res.scalars().all()]


class TransferRequest(BaseModel):
    to_address: str
    amount_usd: float
    amount_sol: float = 0.0
    amount_usdc: float = 0.0
    currency: str = "SOL"
    kind: str = "transfer"

@router.post("/transfer")
async def transfer(req: TransferRequest, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner")), idempotency_key: str | None = Header(default=None, alias="Idempotency-Key")):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    wuuid = UUID(ws)

    # idempotency
    if idempotency_key:
        res = await db.execute(select(Transaction).where(Transaction.workspace_id == wuuid))
        for t in res.scalars().all():
            if (t.metadata_ or {}).get("idempotency_key") == idempotency_key:
                return {"id": str(t.id), "status": t.status.value, "idempotent": True}

    pres = await db.execute(select(SpendingPolicy).where(SpendingPolicy.workspace_id == wuuid))
    policy = pres.scalar_one_or_none()
    threshold = (policy.approval_threshold_usd if policy else 0) or 0
    # Default: require approval for any amount when no explicit threshold is set (safe default)
    if threshold == 0:
        threshold = 0.01
    if policy:
        if policy.max_transaction_usd and req.amount_usd > policy.max_transaction_usd:
            raise HTTPException(400, "exceeds max transaction")
    if req.amount_usd >= threshold:
        from app.models.approvals import Approval
        ap = Approval(workspace_id=wuuid, requested_by=payload.get("sub", "system"), status="pending", reason=f"Transfer {req.amount_usd} USDC requires approval")
        db.add(ap)
        await db.commit()
        await db.refresh(ap)
        await record_audit(db, wuuid, payload.get("sub", "system"), "transfer.approval_required", str(ap.id), {"amount": req.amount_usd})
        await notify(db, wuuid, "financial", "Approval required", f"Transfer of {req.amount_usd} USDC requires approval")
        return {"status": "approval_required", "approval_id": str(ap.id)}
    if policy:
        # daily limit
        if policy.daily_limit_usd:
            start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
            res = await db.execute(select(Transaction).where(Transaction.workspace_id == wuuid, Transaction.created_at >= start))
            spent_today = sum(t.amount_usd for t in res.scalars().all())
            if spent_today + req.amount_usd > policy.daily_limit_usd:
                raise HTTPException(400, "exceeds daily limit")
        # monthly budget
        if policy.monthly_budget_usd:
            start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            res = await db.execute(select(Transaction).where(Transaction.workspace_id == wuuid, Transaction.created_at >= start))
            spent_month = sum(t.amount_usd for t in res.scalars().all())
            if spent_month + req.amount_usd > policy.monthly_budget_usd:
                raise HTTPException(400, "exceeds monthly budget")

    if req.currency.upper() == "USDC" and req.amount_usdc > 0:
        exec_res = await sol.transfer_usdc(req.to_address, req.amount_usdc)
    elif req.amount_sol > 0:
        exec_res = await sol.transfer_sol(req.to_address, req.amount_sol)
    else:
        exec_res = {"ok": True, "skipped": True}
    status = TxStatus.submitted if exec_res.get("ok") else TxStatus.failed
    sig = exec_res.get("signature")
    if sig:
        v = await sol.verify_transaction(sig)
        if v.get("confirmed"):
            status = TxStatus.confirmed
    tx = Transaction(workspace_id=wuuid, kind=req.kind, amount_usd=req.amount_usd, currency="USDC", status=status, counterparty=req.to_address, signature=sig, metadata_={"exec": exec_res, "idempotency_key": idempotency_key})
    db.add(tx)
    await db.commit()
    await db.refresh(tx)
    await record_audit(db, wuuid, payload.get("sub", "system"), "transaction.created", str(tx.id), {"amount": req.amount_usd, "status": status.value})
    await notify(db, wuuid, "financial", "Transaction recorded", f"{req.amount_usd} USDC {status.value}")
    return {"id": str(tx.id), "status": tx.status.value, "signature": sig, "exec": exec_res}

class EscrowCreate(BaseModel):
    amount_usd: float
    counterparty: str | None = None
    amount_sol: float = 0.0

@router.post("/escrow")
async def create_escrow(req: EscrowCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    wuuid = UUID(ws)
    # Escrow requires approval before any funds move
    from app.models.approvals import Approval
    ap = Approval(workspace_id=wuuid, requested_by=payload.get("sub", "system"), status="pending", reason=f"Escrow {req.amount_usd} USDC requires approval")
    db.add(ap)
    esc = Escrow(workspace_id=wuuid, amount_usd=req.amount_usd, counterparty=req.counterparty, status="pending_approval")
    db.add(esc)
    await db.commit()
    await db.refresh(esc)
    await db.refresh(ap)
    await record_audit(db, wuuid, payload.get("sub", "system"), "escrow.approval_required", str(esc.id), {"amount": req.amount_usd})
    await notify(db, wuuid, "financial", "Approval required", f"Escrow of {req.amount_usd} USDC requires approval")
    return {"id": str(esc.id), "status": esc.status, "approval_id": str(ap.id)}

@router.post("/escrow/{escrow_id}/release")
async def release_escrow(escrow_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    esc = await db.get(Escrow, escrow_id)
    if not esc or str(esc.workspace_id) != ws:
        raise HTTPException(404, "not found")
    esc.status = "released"
    await db.commit()
    await record_audit(db, UUID(ws), payload.get("sub", "system"), "escrow.released", str(esc.id), {})
    return {"id": str(esc.id), "status": esc.status}

class PolicyUpdate(BaseModel):
    monthly_budget_usd: float = 0
    daily_limit_usd: float = 0
    max_transaction_usd: float = 0
    approval_threshold_usd: float = 0

@router.put("/policy")
async def update_policy(req: PolicyUpdate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    wuuid = UUID(ws)
    res = await db.execute(select(SpendingPolicy).where(SpendingPolicy.workspace_id == wuuid))
    p = res.scalar_one_or_none()
    if not p:
        p = SpendingPolicy(workspace_id=wuuid)
        db.add(p)
    p.monthly_budget_usd = req.monthly_budget_usd
    p.daily_limit_usd = req.daily_limit_usd
    p.max_transaction_usd = req.max_transaction_usd
    p.approval_threshold_usd = req.approval_threshold_usd
    await db.commit()
    await db.refresh(p)
    return {"ok": True}

@router.get("/escrows")
async def list_escrows(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    res = await db.execute(select(Escrow).where(Escrow.workspace_id == ws).order_by(Escrow.created_at.desc()))
    return [{"id": str(e.id), "amount_usd": e.amount_usd, "status": e.status, "counterparty": e.counterparty, "purchase_order_id": (str(e.purchase_order_id) if e.purchase_order_id else None), "created_at": e.created_at.isoformat()} for e in res.scalars().all()]

@router.get("/policy")
async def get_policy(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return None
    res = await db.execute(select(SpendingPolicy).where(SpendingPolicy.workspace_id == UUID(ws)))
    p = res.scalar_one_or_none()
    if not p:
        return None
    return {"monthly_budget_usd": p.monthly_budget_usd, "daily_limit_usd": p.daily_limit_usd, "max_transaction_usd": p.max_transaction_usd, "approval_threshold_usd": p.approval_threshold_usd}