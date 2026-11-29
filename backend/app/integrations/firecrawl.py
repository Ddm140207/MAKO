from __future__ import annotations
from typing import Any
from app.core.config import get_settings


def _to_dict(value: Any) -> dict[str, Any]:
    if isinstance(value, dict):
        return value
    dump = getattr(value, "model_dump", None)
    if callable(dump):
        data = dump()
        if isinstance(data, dict):
            return data
    return {}


def _normalize_search_results(data: Any) -> list[dict[str, Any]]:
    raw: Any = data
    if isinstance(data, dict):
        raw = data.get("web")
        if raw is None:
            inner = data.get("data")
            if isinstance(inner, dict):
                raw = inner.get("web") or inner.get("results") or inner
            elif isinstance(inner, list):
                raw = inner
            else:
                raw = data.get("results") or []
    if not isinstance(raw, list):
        return []
    items: list[dict[str, Any]] = []
    for item in raw:
        row = item if isinstance(item, dict) else _to_dict(item)
        if not row:
            continue
        url = row.get("url") or row.get("link")
        title = row.get("title") or url
        if not title and not url:
            continue
        items.append({
            "title": title,
            "url": url,
            "description": row.get("description") or row.get("snippet") or "",
        })
    return items


class FirecrawlAdapter:
    def __init__(self):
        self.settings = get_settings()

    @property
    def configured(self) -> bool:
        return self.settings.firecrawl_configured

    def _client(self):
        if not self.configured:
            raise RuntimeError("Firecrawl is not configured: FIRECRAWL_API_KEY missing")
        from firecrawl import Firecrawl
        return Firecrawl(api_key=self.settings.FIRECRAWL_API_KEY)

    def status(self) -> dict[str, Any]:
        return {"provider": "firecrawl", "configured": self.configured}

    def search(self, query: str, limit: int = 5, timeout: int = 30) -> dict[str, Any]:
        if not self.configured:
            return {"configured": False, "error": "FIRECRAWL_API_KEY not set", "results": []}
        client = self._client()
        try:
            import signal
            res = client.search(query, limit=limit, timeout=timeout)
            data = res if isinstance(res, dict) else _to_dict(res)
            return {"configured": True, "query": query, "results": _normalize_search_results(data)}
        except Exception as e:
            msg = str(e).lower()
            if "429" in msg or "rate" in msg:
                err = "rate_limited"
            elif "402" in msg or "credit" in msg or "balance" in msg or "payment" in msg:
                err = "insufficient_credits"
            elif "timeout" in msg or "timed out" in msg:
                err = "timeout"
            else:
                err = str(e)
            return {"configured": True, "error": err, "results": []}

    def scrape(self, url: str) -> dict[str, Any]:
        if not self.configured:
            return {"configured": False, "error": "FIRECRAWL_API_KEY not set", "content": None}
        client = self._client()
        try:
            res = client.scrape(url)
            data = res if isinstance(res, dict) else _to_dict(res)
            return {"configured": True, "url": url, "data": data}
        except Exception as e:
            return {"configured": True, "error": str(e), "data": None}

    def scrape_json(self, url: str, schema: dict[str, Any], prompt: str | None = None) -> dict[str, Any]:
        """Structured extraction via scrape + JSON schema (replaces the deprecated /extract endpoint)."""
        if not self.configured:
            return {"configured": False, "error": "FIRECRAWL_API_KEY not set", "data": None}
        client = self._client()
        try:
            fmt: dict[str, Any] = {"type": "json", "schema": schema}
            if prompt:
                fmt["prompt"] = prompt
            res = client.scrape(url, formats=[fmt])
            data = res if isinstance(res, dict) else _to_dict(res)
            return {"configured": True, "url": url, "json": data.get("json"), "data": data}
        except Exception as e:
            return {"configured": True, "error": str(e), "data": None}
