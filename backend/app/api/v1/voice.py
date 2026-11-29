import httpx
from fastapi import APIRouter, Depends, UploadFile, File
from app.core.deps import get_token_payload, require_roles
from app.core.config import get_settings

router = APIRouter(prefix="/voice", tags=["voice"])

ELEVENLABS_STT_URL = "https://api.elevenlabs.io/v1/speech-to-text"


@router.post("/transcribe")
async def transcribe(file: UploadFile = File(...), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    settings = get_settings()
    api_key = settings.ELEVENLABS_API_KEY.strip()
    if not api_key:
        return {"configured": False, "error": "ELEVENLABS_API_KEY not set", "text": None}
    try:
        audio = await file.read()
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(
                ELEVENLABS_STT_URL,
                headers={"xi-api-key": api_key},
                data={"model_id": "scribe_v2"},
                files={"file": (file.filename or "audio.webm", audio, file.content_type or "audio/webm")},
            )
        resp.raise_for_status()
        return {"configured": True, "text": resp.json().get("text")}
    except Exception as e:
        return {"configured": True, "error": str(e), "text": None}