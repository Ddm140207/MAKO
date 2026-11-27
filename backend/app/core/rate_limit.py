import os
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.core.config import get_settings


def rate_limit(default: str) -> str:
    if os.getenv("APP_ENV") == "testing" or os.getenv("TESTING") == "1":
        return "10000/minute"
    return default


settings = get_settings()
storage_uri = None
if not (os.getenv("APP_ENV") == "testing" or os.getenv("TESTING") == "1"):
    try:
        import redis
        r = redis.Redis.from_url(settings.REDIS_URL)
        r.ping()
        storage_uri = settings.REDIS_URL
    except Exception:
        storage_uri = None
limiter = Limiter(key_func=get_remote_address, storage_uri=storage_uri)