from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.models.communication import CallSession, CallStatus
from sqlalchemy import select

router = APIRouter(prefix="/calls", tags=["calls"])


class CallCreate(BaseModel):
    to_number: str
    agent_name: str = "MAKO"
    task_id: UUID | None = None


@router.post("")
async def create_call(req: CallCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    cs = CallSession(workspace_id=UUID(ws), to_number=req.to_number, agent_name=req.agent_name, task_id=req.task_id, status=CallStatus.queued)
    db.add(cs)
    await db.commit()
    await db.refresh(cs)
    from app.integrations.elevenlabs import ElevenLabsAdapter
    el = ElevenLabsAdapter()
    res = el.initiate_call(req.to_number, req.agent_name, str(req.task_id) if req.task_id else None)
    cs.provider_call_id = res.get("call_id")
    await db.commit()
    return {"id": str(cs.id), "status": cs.status.value, "provider": res}


@router.get("")
async def list_calls(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(CallSession).where(CallSession.workspace_id == UUID(ws)).order_by(CallSession.created_at.desc()))
    return [{"id": str(c.id), "to_number": c.to_number, "agent_name": c.agent_name, "status": c.status.value, "transcript": c.transcript, "structured_result": c.structured_result} for c in res.scalars().all()]


@router.get("/{call_id}")
async def get_call(call_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    c = await owned(db, CallSession, call_id, ws)
    return {"id": str(c.id), "to_number": c.to_number, "agent_name": c.agent_name, "status": c.status.value, "transcript": c.transcript, "structured_result": c.structured_result}