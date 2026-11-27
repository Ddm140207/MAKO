from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.models.agent_memory import AgentMemory
from pydantic import BaseModel as _BaseModel
from app.models.agents import AgentConfig
from app.models.agents import AgentConfig
from sqlalchemy import select
from app.services.audit import record_audit

router = APIRouter(prefix="/agents", tags=["agents"])


@router.get("")
async def list_agents(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(AgentConfig).where(AgentConfig.workspace_id == UUID(ws)))
    return [{"id": str(a.id), "name": a.name, "role": a.role, "model": a.model, "tools": a.tools, "is_active": a.is_active} for a in res.scalars().all()]


class AgentCreate(BaseModel):
    name: str
    role: str
    system_prompt: str = "You are a MAKO agent."
    model: str = "gpt-4o-mini"
    tools: list[str] = []


@router.post("")
async def create_agent(req: AgentCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace")
    a = AgentConfig(workspace_id=UUID(ws), name=req.name, role=req.role, system_prompt=req.system_prompt, model=req.model, tools=req.tools)
    db.add(a)
    await db.commit()
    await db.refresh(a)
    return {"id": str(a.id)}


@router.get("/{agent_id}")
async def get_agent(agent_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    a = await owned(db, AgentConfig, agent_id, ws)
    return {"id": str(a.id), "name": a.name, "role": a.role, "model": a.model, "tools": a.tools, "system_prompt": a.system_prompt, "is_active": a.is_active}


class MemoryUpsert(_BaseModel):
    key: str
    value: dict = {}


@router.get("/{agent_name}/memory")
async def list_memory(agent_name: str, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    res = await db.execute(select(AgentMemory).where(AgentMemory.workspace_id == ws, AgentMemory.agent_name == agent_name))
    return [{"id": str(m.id), "key": m.key, "value": m.value, "updated_at": m.updated_at.isoformat()} for m in res.scalars().all()]


@router.post("/{agent_name}/memory")
async def upsert_memory(agent_name: str, req: MemoryUpsert, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    res = await db.execute(select(AgentMemory).where(AgentMemory.workspace_id == ws, AgentMemory.agent_name == agent_name, AgentMemory.key == req.key))
    mem = res.scalar_one_or_none()
    if mem:
        mem.value = req.value
    else:
        mem = AgentMemory(workspace_id=ws, agent_name=agent_name, key=req.key, value=req.value)
        db.add(mem)
    await db.commit()
    await db.refresh(mem)
    await record_audit(db, ws, payload.get("sub", "system"), "agent.memory_upsert", str(mem.id), {"agent": agent_name, "key": req.key})
    return {"id": str(mem.id), "key": mem.key, "value": mem.value}


@router.delete("/{agent_name}/memory/{key}")
async def delete_memory(agent_name: str, key: str, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    res = await db.execute(select(AgentMemory).where(AgentMemory.workspace_id == ws, AgentMemory.agent_name == agent_name, AgentMemory.key == key))
    mem = res.scalar_one_or_none()
    if not mem:
        raise HTTPException(404, "not found")
    await db.delete(mem)
    await db.commit()
    return {"deleted": True}