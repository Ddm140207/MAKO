from __future__ import annotations
import uuid
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession


def ws_uuid(payload: dict) -> uuid.UUID:
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "no workspace in token")
    return uuid.UUID(ws)


def org_uuid(payload: dict) -> uuid.UUID:
    org = payload.get("org_id")
    if not org:
        raise HTTPException(400, "no organization in token")
    return uuid.UUID(org)


async def owned(db: AsyncSession, model, resource_id: uuid.UUID, workspace: uuid.UUID, field: str = "workspace_id"):
    obj = await db.get(model, resource_id)
    if obj is None or getattr(obj, field, None) != workspace:
        raise HTTPException(404, "not found")
    return obj