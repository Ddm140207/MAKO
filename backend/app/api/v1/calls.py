from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.core.config import get_settings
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
    if res.get("ok") is False:
        cs.failure_reason = res.get("error")
        cs.status = CallStatus.failed
    await db.commit()
    return {"id": str(cs.id), "status": cs.status.value, "provider": res}


@router.get("")
async def list_calls(
    db: AsyncSession = Depends(get_db),
    payload=Depends(get_token_payload),
    direction: str | None = Query(default=None),
    status: str | None = Query(default=None),
    supplier_id: UUID | None = Query(default=None),
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0),
):
    ws = payload.get("ws_id")
    if not ws:
        return []
    q = select(CallSession).where((CallSession.workspace_id == UUID(ws)) | (CallSession.workspace_id.is_(None)))
    if direction:
        q = q.where(CallSession.direction == direction)
    if status:
        q = q.where(CallSession.status == status)
    if supplier_id:
        q = q.where(CallSession.supplier_id == supplier_id)
    q = q.order_by(CallSession.created_at.desc()).limit(limit).offset(offset)
    res = await db.execute(q)
    rows = res.scalars().all()
    return [
        {
            "id": str(c.id),
            "elevenlabs_conversation_id": c.elevenlabs_conversation_id,
            "direction": c.direction,
            "caller_number": c.caller_number,
            "recipient_number": c.recipient_number,
            "to_number": c.to_number,
            "agent_name": c.agent_name,
            "status": c.status.value,
            "started_at": c.started_at.isoformat() if c.started_at else None,
            "ended_at": c.ended_at.isoformat() if c.ended_at else None,
            "duration_seconds": c.duration_seconds,
            "call_summary": c.call_summary,
            "supplier_id": str(c.supplier_id) if c.supplier_id else None,
            "procurement_request_id": str(c.procurement_request_id) if c.procurement_request_id else None,
            "failure_reason": c.failure_reason,
            "created_at": c.created_at.isoformat(),
        }
        for c in rows
    ]


@router.get("/{call_id}")
async def get_call(call_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    c = await db.get(CallSession, call_id)
    if c is None or (c.workspace_id is not None and c.workspace_id != ws):
        raise HTTPException(404, "not found")
    return {
        "id": str(c.id),
        "elevenlabs_conversation_id": c.elevenlabs_conversation_id,
        "direction": c.direction,
        "caller_number": c.caller_number,
        "recipient_number": c.recipient_number,
        "to_number": c.to_number,
        "from_number": c.from_number,
        "agent_name": c.agent_name,
        "agent_id": c.agent_id,
        "status": c.status.value,
        "started_at": c.started_at.isoformat() if c.started_at else None,
        "ended_at": c.ended_at.isoformat() if c.ended_at else None,
        "duration_seconds": c.duration_seconds,
        "call_summary": c.call_summary,
        "transcript": c.transcript,
        "extracted_data": c.extracted_data or {},
        "structured_result": c.structured_result or {},
        "recording_reference": c.recording_reference,
        "failure_reason": c.failure_reason,
        "supplier_id": str(c.supplier_id) if c.supplier_id else None,
        "procurement_request_id": str(c.procurement_request_id) if c.procurement_request_id else None,
        "created_at": c.created_at.isoformat(),
    }


@router.get("/{call_id}/transcript")
async def get_transcript(call_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    c = await db.get(CallSession, call_id)
    if c is None or (c.workspace_id is not None and c.workspace_id != ws):
        raise HTTPException(404, "not found")
    return {"id": str(c.id), "transcript": c.transcript or ""}


@router.get("/{call_id}/extracted")
async def get_extracted(call_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    c = await db.get(CallSession, call_id)
    if c is None or (c.workspace_id is not None and c.workspace_id != ws):
        raise HTTPException(404, "not found")
    return {"id": str(c.id), "extracted_data": c.extracted_data or {}, "summary": c.call_summary}


@router.get("/{call_id}/recording")
async def get_recording(call_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    c = await db.get(CallSession, call_id)
    if c is None or (c.workspace_id is not None and c.workspace_id != ws):
        raise HTTPException(404, "not found")
    if not c.recording_reference:
        raise HTTPException(404, "no recording available")
    return {"id": str(c.id), "recording_reference": c.recording_reference}


@router.get("/health/webhook")
async def webhook_health():
    settings = get_settings()
    return {"configured": settings.elevenlabs_configured, "webhook_secret_set": bool(settings.WEBHOOK_SECRET.strip())}