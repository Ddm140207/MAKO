from __future__ import annotations
import math
import re
from typing import Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.knowledge import KnowledgeDocument
from app.models.operations import Operation
from app.models.procurement import ProcurementRequest, Supplier, SupplierOffer
from app.models.procurement_extra import PurchaseOrder, Negotiation
from app.models.financial import Transaction, Escrow
from app.core.config import get_settings


def _tokens(text: str) -> set[str]:
    return {t for t in re.findall(r"[a-z0-9]{3,}", text.lower())}


def _keyword_score(query: str, doc: KnowledgeDocument) -> float:
    q = _tokens(query)
    if not q:
        return 0.0
    d = _tokens(f"{doc.title} {doc.content} {' '.join(doc.tags or [])}")
    return len(q & d) / max(len(q), 1)


async def _embed(text: str) -> list[float] | None:
    settings = get_settings()
    if not settings.OPENAI_API_KEY.strip():
        return None
    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        resp = await client.embeddings.create(model="text-embedding-3-small", input=text[:8000])
        return resp.data[0].embedding
    except Exception:
        return None


def _cosine(a: list[float], b: list[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0


async def upsert_document(db: AsyncSession, workspace_id: UUID, title: str, content: str, source: str, category: str = "general", tags: list[str] | None = None) -> KnowledgeDocument:
    res = await db.execute(select(KnowledgeDocument).where(KnowledgeDocument.workspace_id == workspace_id, KnowledgeDocument.source == source))
    doc = res.scalar_one_or_none()
    embedding = await _embed(f"{title}\n{content}")
    if doc:
        doc.title = title
        doc.content = content
        doc.category = category
        doc.tags = tags or []
        doc.embedding = embedding
    else:
        doc = KnowledgeDocument(workspace_id=workspace_id, title=title, content=content, source=source, category=category, tags=tags or [], embedding=embedding)
        db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return doc


async def sync_workspace(db: AsyncSession, workspace_id: UUID) -> dict[str, Any]:
    """Automatically derive business knowledge from operational records."""
    created = 0

    ops = await db.execute(select(Operation).where(Operation.workspace_id == workspace_id))
    for op in ops.scalars().all():
        await upsert_document(db, workspace_id, f"Operation: {op.title}", f"Objective: {op.objective}\nStatus: {op.status.value}", f"operation:{op.id}", "operations", ["operation", op.status.value])
        created += 1

    suppliers = await db.execute(select(Supplier).where(Supplier.workspace_id == workspace_id))
    for s in suppliers.scalars().all():
        await upsert_document(db, workspace_id, f"Supplier: {s.name}", f"Country: {s.country or 'unknown'}\nWebsite: {s.website or 'n/a'}\nVerified: {s.verified}\nNotes: {s.notes or ''}", f"supplier:{s.id}", "suppliers", ["supplier", "verified" if s.verified else "unverified"])
        created += 1

    reqs = await db.execute(select(ProcurementRequest).where(ProcurementRequest.workspace_id == workspace_id))
    for r in reqs.scalars().all():
        await upsert_document(db, workspace_id, f"Procurement: {r.title}", f"Description: {r.description}\nQuantity: {r.quantity} {r.unit}\nBudget: {r.budget_usd or 'n/a'}\nDestination: {r.destination or 'n/a'}\nStatus: {r.status.value}", f"procurement:{r.id}", "procurement", ["procurement", r.status.value])
        created += 1

    pos = await db.execute(select(PurchaseOrder).where(PurchaseOrder.workspace_id == workspace_id))
    for po in pos.scalars().all():
        await upsert_document(db, workspace_id, f"Purchase order {po.id}", f"Status: {po.status.value}\nTotal: {po.total_usd} USD\nTerms: {po.terms or 'n/a'}", f"purchase_order:{po.id}", "procurement", ["purchase_order", po.status.value])
        created += 1

    txs = await db.execute(select(Transaction).where(Transaction.workspace_id == workspace_id))
    for t in txs.scalars().all():
        await upsert_document(db, workspace_id, f"Transaction {t.kind}", f"Amount: {t.amount_usd} {t.currency}\nStatus: {t.status.value}\nCounterparty: {t.counterparty or 'n/a'}\nSignature: {t.signature or 'n/a'}", f"transaction:{t.id}", "finance", ["transaction", t.kind, t.status.value])
        created += 1

    escrows = await db.execute(select(Escrow).where(Escrow.workspace_id == workspace_id))
    for e in escrows.scalars().all():
        await upsert_document(db, workspace_id, f"Escrow {e.id}", f"Amount: {e.amount_usd} USD\nStatus: {e.status}\nCounterparty: {e.counterparty or 'n/a'}", f"escrow:{e.id}", "finance", ["escrow", e.status])
        created += 1

    return {"synced": created}


async def search(db: AsyncSession, workspace_id: UUID, query: str, limit: int = 8) -> list[dict[str, Any]]:
    res = await db.execute(select(KnowledgeDocument).where(KnowledgeDocument.workspace_id == workspace_id))
    docs = list(res.scalars().all())
    q_emb = await _embed(query) if docs and any(d.embedding for d in docs) else None
    scored = []
    for doc in docs:
        score = _keyword_score(query, doc)
        if q_emb and doc.embedding:
            score = max(score, _cosine(q_emb, doc.embedding))
        if score > 0:
            scored.append((score, doc))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [
        {"id": str(d.id), "title": d.title, "content": d.content, "source": d.source, "category": d.category, "score": round(score, 4)}
        for score, d in scored[:limit]
    ]