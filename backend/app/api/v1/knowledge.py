from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid
from app.models.knowledge import KnowledgeDocument
from app.domains.knowledge.service import sync_workspace, upsert_document, search
from app.services.audit import record_audit

router = APIRouter(prefix="/knowledge", tags=["knowledge"])


class KnowledgeCreate(BaseModel):
    title: str
    content: str
    category: str = "general"
    tags: list[str] = []


@router.get("")
async def list_documents(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    res = await db.execute(select(KnowledgeDocument).where(KnowledgeDocument.workspace_id == ws).order_by(KnowledgeDocument.updated_at.desc()))
    return [
        {"id": str(d.id), "title": d.title, "content": d.content, "source": d.source, "category": d.category, "tags": d.tags, "updated_at": d.updated_at.isoformat()}
        for d in res.scalars().all()
    ]


@router.post("")
async def create_document(req: KnowledgeCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    doc = await upsert_document(db, ws, req.title, req.content, f"manual:{req.title}", req.category, req.tags)
    await record_audit(db, ws, payload.get("sub", "system"), "knowledge.created", str(doc.id), {"title": req.title})
    return {"id": str(doc.id)}


@router.post("/sync")
async def sync(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    result = await sync_workspace(db, ws)
    await record_audit(db, ws, payload.get("sub", "system"), "knowledge.synced", None, result)
    return result


@router.get("/search")
async def search_knowledge(q: str = Query(min_length=1), limit: int = 8, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    return {"query": q, "results": await search(db, ws, q, limit)}