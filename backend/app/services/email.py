from __future__ import annotations
from app.core.config import get_settings


def send_email(to: str, subject: str, html: str) -> dict:
    settings = get_settings()
    if not settings.RESEND_API_KEY:
        return {"configured": False, "skipped": True}
    try:
        import resend
        resend.api_key = settings.RESEND_API_KEY
        r = resend.Emails.send({"from": settings.EMAIL_FROM, "to": [to], "subject": subject, "html": html})
        return {"configured": True, "id": r.get("id") if isinstance(r, dict) else None}
    except Exception as e:
        return {"configured": True, "error": str(e)}