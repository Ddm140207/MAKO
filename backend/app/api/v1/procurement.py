from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.models.procurement import ProcurementRequest, ProcurementStatus, Supplier, SupplierOffer
from app.models.procurement_extra import PurchaseOrder, Negotiation, PurchaseOrderStatus
from app.models.financial import Escrow, Transaction, TxStatus
from app.services.audit import record_audit
from sqlalchemy import select

router = APIRouter(prefix="/procurement", tags=["procurement"])


class ProcurementCreate(BaseModel):
    title: str
    description: str
    quantity: float = 1
    unit: str = "unit"
    budget_usd: float | None = None
    destination: str | None = None


@router.post("/requests")
async def create_request(req: ProcurementCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    pr = ProcurementRequest(workspace_id=UUID(ws), title=req.title, description=req.description, quantity=req.quantity, unit=req.unit, budget_usd=req.budget_usd, destination=req.destination)
    db.add(pr)
    await db.commit()
    await db.refresh(pr)
    return {"id": str(pr.id)}


@router.get("/requests")
async def list_requests(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(ProcurementRequest).where(ProcurementRequest.workspace_id == UUID(ws)).order_by(ProcurementRequest.created_at.desc()))
    return [{"id": str(p.id), "title": p.title, "status": p.status.value, "quantity": p.quantity, "unit": p.unit, "budget_usd": p.budget_usd} for p in res.scalars().all()]


@router.get("/requests/{request_id}")
async def get_request(request_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    pr = await owned(db, ProcurementRequest, request_id, ws)
    return {"id": str(pr.id), "title": pr.title, "description": pr.description, "status": pr.status.value, "quantity": pr.quantity, "unit": pr.unit, "budget_usd": pr.budget_usd, "destination": pr.destination}


class OfferCreate(BaseModel):
    supplier_id: UUID
    price_usd: float
    price_type: str = "quoted"
    moq: float | None = None
    lead_time_days: int | None = None
    evidence_url: str | None = None


@router.post("/requests/{request_id}/offers")
async def add_offer(request_id: UUID, req: OfferCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    pr = await db.get(ProcurementRequest, request_id)
    if not pr or str(pr.workspace_id) != ws:
        raise HTTPException(404, "request not found")
    offer = SupplierOffer(supplier_id=req.supplier_id, procurement_request_id=request_id, price_usd=req.price_usd, price_type=req.price_type, moq=req.moq, lead_time_days=req.lead_time_days, evidence_url=req.evidence_url)
    db.add(offer)
    await db.commit()
    await db.refresh(offer)
    return {"id": str(offer.id)}


@router.get("/requests/{request_id}/offers")
async def list_offers(request_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    pr = await db.get(ProcurementRequest, request_id)
    if not pr or str(pr.workspace_id) != ws:
        raise HTTPException(404, "request not found")
    res = await db.execute(select(SupplierOffer).where(SupplierOffer.procurement_request_id == request_id))
    return [{"id": str(o.id), "supplier_id": str(o.supplier_id), "price_usd": o.price_usd, "price_type": o.price_type, "moq": o.moq, "lead_time_days": o.lead_time_days, "evidence_url": o.evidence_url} for o in res.scalars().all()]


class NegotiationCreate(BaseModel):
    supplier_id: UUID | None = None
    channel: str = "voice"
    summary: str | None = None


@router.post("/requests/{request_id}/negotiations")
async def add_negotiation(request_id: UUID, req: NegotiationCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    pr = await db.get(ProcurementRequest, request_id)
    if not pr or str(pr.workspace_id) != ws:
        raise HTTPException(404, "request not found")
    neg = Negotiation(workspace_id=UUID(ws), procurement_request_id=request_id, supplier_id=req.supplier_id, channel=req.channel, summary=req.summary, status="planned")
    db.add(neg)
    await db.commit()
    await db.refresh(neg)
    return {"id": str(neg.id)}


@router.get("/requests/{request_id}/negotiations")
async def list_negotiations(request_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(Negotiation).where(Negotiation.procurement_request_id == request_id))
    return [{"id": str(n.id), "supplier_id": (str(n.supplier_id) if n.supplier_id else None), "channel": n.channel, "status": n.status, "summary": n.summary} for n in res.scalars().all()]


class POCreate(BaseModel):
    supplier_id: UUID | None = None
    procurement_request_id: UUID | None = None
    total_usd: float = 0
    terms: str | None = None


@router.post("/purchase-orders")
async def create_po(req: POCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    po = PurchaseOrder(workspace_id=UUID(ws), supplier_id=req.supplier_id, procurement_request_id=req.procurement_request_id, total_usd=req.total_usd, terms=req.terms, status="draft")
    db.add(po)
    await db.commit()
    await db.refresh(po)
    return {"id": str(po.id)}


@router.get("/purchase-orders")
async def list_pos(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(PurchaseOrder).where(PurchaseOrder.workspace_id == UUID(ws)).order_by(PurchaseOrder.created_at.desc()))
    return [{"id": str(p.id), "supplier_id": (str(p.supplier_id) if p.supplier_id else None), "procurement_request_id": (str(p.procurement_request_id) if p.procurement_request_id else None), "status": p.status.value, "total_usd": p.total_usd, "terms": p.terms} for p in res.scalars().all()]


@router.get("/purchase-orders/{po_id}")
async def get_po(po_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    po = await owned(db, PurchaseOrder, po_id, ws)
    return {"id": str(po.id), "status": po.status.value, "total_usd": po.total_usd, "terms": po.terms, "supplier_id": (str(po.supplier_id) if po.supplier_id else None), "procurement_request_id": (str(po.procurement_request_id) if po.procurement_request_id else None)}


class StatusUpdate(BaseModel):
    status: str


@router.patch("/requests/{request_id}/status")
async def update_request_status(request_id: UUID, req: StatusUpdate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    pr = await owned(db, ProcurementRequest, request_id, ws)
    pr.status = ProcurementStatus(req.status)
    await db.commit()
    await db.refresh(pr)
    await record_audit(db, ws, payload.get("sub", "system"), "procurement.request_status", str(pr.id), {"status": pr.status.value})
    return {"id": str(pr.id), "status": pr.status.value}


@router.get("/requests/{request_id}/offers/compare")
async def compare_offers(request_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    pr = await owned(db, ProcurementRequest, request_id, ws)
    res = await db.execute(select(SupplierOffer).where(SupplierOffer.procurement_request_id == request_id))
    offers = list(res.scalars().all())
    offers_sorted = sorted(offers, key=lambda o: (o.price_usd, o.lead_time_days or 9999))
    best = offers_sorted[0] if offers_sorted else None
    return {
        "request_id": str(pr.id),
        "offers": [{"id": str(o.id), "supplier_id": str(o.supplier_id), "price_usd": o.price_usd, "price_type": o.price_type, "moq": o.moq, "lead_time_days": o.lead_time_days} for o in offers_sorted],
        "best_offer_id": (str(best.id) if best else None),
    }


@router.patch("/negotiations/{negotiation_id}/status")
async def update_negotiation_status(negotiation_id: UUID, req: StatusUpdate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    from app.models.procurement_extra import Negotiation
    n = await db.get(Negotiation, negotiation_id)
    if not n or n.workspace_id != ws_uuid(payload):
        raise HTTPException(404, "not found")
    n.status = req.status
    if req.status == "completed":
        n.summary = n.summary or "Negotiation completed"
    await db.commit()
    await db.refresh(n)
    return {"id": str(n.id), "status": n.status}


@router.patch("/purchase-orders/{po_id}/status")
async def update_po_status(po_id: UUID, req: StatusUpdate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    po = await owned(db, PurchaseOrder, po_id, ws)
    po.status = PurchaseOrderStatus(req.status)
    await db.commit()
    await db.refresh(po)
    await record_audit(db, ws, payload.get("sub", "system"), "procurement.po_status", str(po.id), {"status": po.status.value})
    return {"id": str(po.id), "status": po.status.value}


class SettlementRequest(BaseModel):
    amount_sol: float = 0.0


@router.post("/purchase-orders/{po_id}/settle")
async def settle_po(po_id: UUID, req: SettlementRequest, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    po = await owned(db, PurchaseOrder, po_id, ws)
    from app.integrations.solana import SolanaAdapter
    sol = SolanaAdapter()
    # Settlement requires approval; do not auto-transfer funds.
    from app.models.approvals import Approval
    ap = Approval(workspace_id=ws, requested_by=payload.get("sub", "system"), status="pending", reason=f"Settle PO {po.id} requires approval")
    db.add(ap)
    esc = Escrow(workspace_id=ws, purchase_order_id=po.id, amount_usd=po.total_usd, counterparty=(str(po.supplier_id) if po.supplier_id else None), status="pending_approval")
    db.add(esc)
    await db.flush()
    tx = Transaction(workspace_id=ws, kind="settlement", amount_usd=po.total_usd, currency="USDC", status=TxStatus.pending, counterparty=(str(po.supplier_id) if po.supplier_id else None), metadata_={"po_id": str(po.id), "escrow_id": str(esc.id), "approval_id": str(ap.id)})
    db.add(tx)
    await db.commit()
    await db.refresh(esc)
    await db.refresh(tx)
    await db.refresh(ap)
    await record_audit(db, ws, payload.get("sub", "system"), "procurement.settle_approval_required", str(po.id), {"escrow_id": str(esc.id), "transaction_id": str(tx.id), "approval_id": str(ap.id)})
    return {"po_id": str(po.id), "status": "approval_required", "approval_id": str(ap.id), "escrow_id": str(esc.id), "transaction_id": str(tx.id)}