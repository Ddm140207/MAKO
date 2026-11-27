from __future__ import annotations
import asyncio
import json
import uuid
from collections import defaultdict
from datetime import datetime, timezone
from typing import Any

from app.core.config import get_settings


class EventBroker:
    def __init__(self):
        self._subs: dict[str, set[asyncio.Queue]] = defaultdict(set)
        self._listeners: dict[asyncio.Queue, asyncio.Task] = {}
        self._redis = None
        self._redis_checked = False

    async def _redis_client(self):
        if self._redis_checked:
            return self._redis
        self._redis_checked = True
        settings = get_settings()
        try:
            import redis.asyncio as redis_async
            client = redis_async.from_url(settings.REDIS_URL)
            await client.ping()
            self._redis = client
        except Exception:
            self._redis = None
        return self._redis

    def _channel(self, workspace_id: str | None) -> str:
        return f"mako:events:{workspace_id or 'global'}"

    async def publish(self, workspace_id: str | None, event_type: str, data: Any = None) -> dict:
        event = {
            "id": str(uuid.uuid4()),
            "type": event_type,
            "workspace_id": workspace_id,
            "data": data or {},
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        redis = await self._redis_client()
        if redis is not None:
            await redis.publish(self._channel(workspace_id), json.dumps(event))
        else:
            targets = self._subs.get(workspace_id, set()) | self._subs.get(None, set())
            for q in list(targets):
                try:
                    q.put_nowait(event)
                except asyncio.QueueFull:
                    pass
        return event

    async def subscribe(self, workspace_id: str | None = None) -> asyncio.Queue:
        q: asyncio.Queue = asyncio.Queue(maxsize=1000)
        self._subs[workspace_id].add(q)
        redis = await self._redis_client()
        if redis is not None:
            task = asyncio.create_task(self._listen(redis, self._channel(workspace_id), q))
            self._listeners[q] = task
        return q

    async def _listen(self, redis, channel: str, q: asyncio.Queue):
        pubsub = redis.pubsub()
        await pubsub.subscribe(channel)
        try:
            async for message in pubsub.listen():
                if message.get("type") != "message":
                    continue
                try:
                    event = json.loads(message["data"])
                    q.put_nowait(event)
                except Exception:
                    pass
        finally:
            await pubsub.unsubscribe(channel)
            await pubsub.close()

    async def unsubscribe(self, workspace_id: str | None, q: asyncio.Queue):
        if workspace_id in self._subs:
            self._subs[workspace_id].discard(q)
            if not self._subs[workspace_id]:
                del self._subs[workspace_id]
        task = self._listeners.pop(q, None)
        if task is not None:
            task.cancel()
            try:
                await task
            except (asyncio.CancelledError, Exception):
                pass


broker = EventBroker()