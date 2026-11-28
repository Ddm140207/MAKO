from fastapi import APIRouter, Depends
from app.core.deps import require_roles
from app.core.deps import get_token_payload
from app.core.config import get_settings
from app.integrations.firecrawl import FirecrawlAdapter
from app.integrations.elevenlabs import ElevenLabsAdapter
from app.integrations.solana import SolanaAdapter
from app.integrations.storage import StorageAdapter
from app.services.email import send_email
import base64

storage = StorageAdapter()

router = APIRouter(prefix="/integrations", tags=["integrations"])
fc = FirecrawlAdapter()
el = ElevenLabsAdapter()
sol = SolanaAdapter()


@router.get("/status")
async def status(payload=Depends(get_token_payload)):
    return {
        "firecrawl": fc.status(),
        "elevenlabs": el.status(),
        "solana": sol.status(),
        "email": {"provider": "resend", "configured": bool(get_settings().RESEND_API_KEY.strip()), "from": get_settings().EMAIL_FROM},
    }


@router.post("/firecrawl/search")
async def fc_search(body: dict, payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    return fc.search(body.get("query", ""), int(body.get("limit", 5)))


@router.post("/firecrawl/scrape")
async def fc_scrape(body: dict, payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    return fc.scrape(body.get("url", ""))


@router.get("/elevenlabs/voices")
async def el_voices(payload=Depends(get_token_payload)):
    return el.list_voices()


@router.post("/elevenlabs/tts")
async def el_tts(body: dict, payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    return el.text_to_speech(body.get("text", ""), body.get("voice_id", "21m00Tcm4TlvDq8ikWAM"))


@router.get("/tools")
async def tools(payload=Depends(get_token_payload)):
    from app.services.tool_setup import register_tools
    register_tools()
    from app.domains.tools.registry import registry
    return registry.list()

@router.get("/storage/status")
async def storage_status(payload=Depends(get_token_payload)):
    return storage.status()

@router.post("/storage/save")
async def storage_save(body: dict, payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    data = base64.b64decode(body.get("content_base64", ""))
    return storage.save(body.get("filename", "file.bin"), data)