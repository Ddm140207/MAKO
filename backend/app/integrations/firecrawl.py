from __future__ import annotations
from typing import Any
from app.core.config import get_settings


class FirecrawlAdapter:
    def __init__(self):
        self.settings = get_settings()

    @property
    def configured(self) -> bool:
        return self.settings.firecrawl_configured

    def _client(self):
        if not self.configured:
            raise RuntimeError("Firecrawl is not configured: FIRECRAWL_API_KEY missing")
        from firecrawl import FirecrawlApp
        return FirecrawlApp(api_key=self.settings.FIRECRAWL_API_KEY)

    def status(self) -> dict[str, Any]:
        return {"provider": "firecrawl", "configured": self.configured}

    def search(self, query: str, limit: int = 5) -> dict[str, Any]:
        if not self.configured:
            return {"configured": False, "error": "FIRECRAWL_API_KEY not set", "results": []}
        client = self._client()
        try:
            res = client.search(query, limit=limit)
            # normalize
            data = res if isinstance(res, dict) else getattr(res, "model_dump", lambda: {})()
            return {"configured": True, "query": query, "results": data}
        except Exception as e:
            return {"configured": True, "error": str(e), "results": []}

    def scrape(self, url: str) -> dict[str, Any]:
        if not self.configured:
            return {"configured": False, "error": "FIRECRAWL_API_KEY not set", "content": None}
        client = self._client()
        try:
            res = client.scrape_url(url)
            data = res if isinstance(res, dict) else getattr(res, "model_dump", lambda: {})()
            return {"configured": True, "url": url, "data": data}
        except Exception as e:
            return {"configured": True, "error": str(e), "data": None}