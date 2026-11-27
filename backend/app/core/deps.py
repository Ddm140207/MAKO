from fastapi import Depends, HTTPException, Header
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.core.security import decode_token
from app.models.identity import User
from sqlalchemy import select
import uuid


async def get_current_user(authorization: str | None = Header(default=None), db: AsyncSession = Depends(get_db)) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(401, "Missing bearer token")
    token = authorization.split(" ", 1)[1]
    payload = decode_token(token)
    if not payload:
        raise HTTPException(401, "Invalid token")
    uid = payload.get("sub")
    try:
        user_uuid = uuid.UUID(uid)
    except Exception:
        raise HTTPException(401, "Invalid subject")
    res = await db.execute(select(User).where(User.id == user_uuid))
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(401, "User not found")
    return user


def get_token_payload(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(401, "Missing bearer token")
    token = authorization.split(" ", 1)[1]
    payload = decode_token(token)
    if not payload:
        raise HTTPException(401, "Invalid token")
    return payload


ROLE_RANK = {"viewer": 0, "member": 1, "admin": 2, "owner": 3}


def require_roles(*roles: str):
    min_rank = min(ROLE_RANK.get(r, 0) for r in roles) if roles else 0

    def checker(payload: dict = Depends(get_token_payload)) -> dict:
        if ROLE_RANK.get(payload.get("role", "viewer"), 0) < min_rank:
            raise HTTPException(403, "Insufficient role")
        return payload

    return checker