from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from app.core.deps import get_token_payload, require_roles
from app.core.config import get_settings

router = APIRouter(prefix="/voice", tags=["voice"])


@router.post("/transcribe")
async def transcribe(file: UploadFile = File(...), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    settings = get_settings()
    api_key = settings.OPENROUTER_API_KEY.strip() or settings.OPENAI_API_KEY.strip()
    if not api_key:
        return {"configured": False, "error": "OPENROUTER_API_KEY or OPENAI_API_KEY not set", "text": None}
    base_url = "https://openrouter.ai/api/v1" if settings.OPENROUTER_API_KEY.strip() else None
    model = "openai/whisper-1" if settings.OPENROUTER_API_KEY.strip() else "whisper-1"
    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=api_key, base_url=base_url)
        audio = await file.read()
        resp = await client.audio.transcriptions.create(model=model, file=(file.filename or "audio.webm", audio, file.content_type or "audio/webm"))
        return {"configured": True, "text": getattr(resp, "text", None)}
    except Exception as e:
        return {"configured": True, "error": str(e), "text": None}