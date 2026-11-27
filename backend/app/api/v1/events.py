import asyncio
import json
from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from app.core.security import decode_token
from app.core.events import broker

router = APIRouter(prefix="/events", tags=["events"])


@router.get("/stream")
async def stream(token: str | None = Query(default=None)):
    payload = decode_token(token) if token else None
    if not payload:
        raise HTTPException(401, "missing or invalid token")
    ws = payload.get("ws_id")

    async def gen():
        q = await broker.subscribe(ws)
        try:
            yield f"data: {json.dumps({'type': 'connected', 'workspace': ws})}\n\n"
            while True:
                try:
                    event = await asyncio.wait_for(q.get(), timeout=15)
                    yield f"data: {json.dumps(event)}\n\n"
                except asyncio.TimeoutError:
                    yield f"data: {json.dumps({'type': 'heartbeat'})}\n\n"
        finally:
            await broker.unsubscribe(ws, q)

    return StreamingResponse(gen(), media_type="text/event-stream")