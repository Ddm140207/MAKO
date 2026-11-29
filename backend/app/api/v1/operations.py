from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.domains.agents.runtime import AgentRuntime
from app.models.operations import Operation, OperationStatus
from sqlalchemy import select

router = APIRouter(prefix="/operations", tags=["operations"])


class CreateOperationRequest(BaseModel):
    objective: str
    mode: str = "work"  # work | plan | chat


@router.post("/run")
async def run_operation(req: CreateOperationRequest, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    mode = (req.mode or "work").lower()
    if mode == "chat":
        from app.domains.intelligence.gateway import LLMGateway
        gw = LLMGateway()
        system = "You are MAKO, an autonomous commerce and supply-chain assistant. Answer questions conversationally and helpfully. Do not execute tasks unless the user switches to work mode."
        res = await gw.complete(req.objective, system=system)
        text = res.get("text") if isinstance(res, dict) else None
        if not text:
            text = res.get("error") if isinstance(res, dict) else "No response"
        return {"mode": "chat", "reply": text, "configured": res.get("configured", True) if isinstance(res, dict) else True}
    runtime = AgentRuntime(db)
    if mode == "plan":
        return await runtime.run_operation_plan(UUID(ws), req.objective, plan_only=True)
    return await runtime.run_operation_plan(UUID(ws), req.objective)


@router.get("")
async def list_operations(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    res = await db.execute(select(Operation).where(Operation.workspace_id == UUID(ws)).order_by(Operation.created_at.desc()))
    ops = res.scalars().all()
    return [{"id": str(o.id), "title": o.title, "status": o.status.value, "created_at": o.created_at.isoformat()} for o in ops]


@router.get("/{operation_id}")
async def get_operation(operation_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    op = await owned(db, Operation, operation_id, ws)
    return {"id": str(op.id), "title": op.title, "objective": op.objective, "status": op.status.value, "created_at": op.created_at.isoformat()}