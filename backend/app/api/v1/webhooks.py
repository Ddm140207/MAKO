from fastapi import APIRouter, Request, HTTPException, Header
import hmac, hashlib, json
from app.core.config import get_settings

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


def verify_signature(secret: str, body: bytes, signature: str | None) -> bool:
    if not secret:
        return True  # dev mode; production must set WEBHOOK_SECRET
    if not signature:
        return False
    expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    # allow sha256= prefix
    sig = signature.split("=", 1)[-1] if "=" in signature else signature
    return hmac.compare_digest(sig, expected)


@router.post("/elevenlabs")
async def elevenlabs_webhook(request: Request, x_webhook_signature: str | None = Header(default=None, alias="X-Webhook-Signature")):
    settings = get_settings()
    raw = await request.body()
    if not verify_signature(settings.WEBHOOK_SECRET, raw, x_webhook_signature):
        raise HTTPException(401, "invalid signature")
    body = json.loads(raw or b"{}")
    return {"received": True, "type": body.get("type"), "configured": settings.elevenlabs_configured}