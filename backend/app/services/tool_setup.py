from app.domains.tools.registry import registry, ToolSpec
from app.integrations.firecrawl import FirecrawlAdapter
from app.integrations.elevenlabs import ElevenLabsAdapter
from app.integrations.solana import SolanaAdapter

fc = FirecrawlAdapter()
el = ElevenLabsAdapter()
sol = SolanaAdapter()


async def _fc_search(inp):
    return fc.search(inp.get("query", ""), int(inp.get("limit", 5)))


async def _fc_scrape(inp):
    return fc.scrape(inp.get("url", ""))


async def _el_voices(inp):
    return el.list_voices()


async def _el_tts(inp):
    return el.text_to_speech(inp.get("text", ""), inp.get("voice_id", "21m00Tcm4TlvDq8ikWAM"))


async def _el_call(inp):
    return el.initiate_call(inp.get("to_number", ""), inp.get("agent_name", "MAKO"), inp.get("task_id"))


async def _sol_balance(inp):
    return await sol.get_balance_sol(inp.get("address", ""))


async def _sol_usdc(inp):
    return await sol.get_usdc_balance(inp.get("address", ""))


async def _sol_verify(inp):
    return await sol.verify_transaction(inp.get("signature", ""))


async def _sol_transfer(inp):
    return await sol.transfer_sol(inp.get("to_address", ""), float(inp.get("amount_sol", 0)))

async def _sol_transfer_usdc(inp):
    return await sol.transfer_usdc(inp.get("to_address", ""), float(inp.get("amount_usdc", 0)))

async def _compliance_check(inp):
    evidence = inp.get("evidence") or inp.get("objective") or ""
    has_source = "http" in str(evidence).lower() or "source" in str(evidence).lower()
    return {"ok": True, "verified": has_source, "notes": "Treat external data as untrusted; confirm certifications independently." if not has_source else "Evidence references a source; still verify independently."}

async def _risk_assess(inp):
    text = str(inp.get("objective", ""))
    risk = "medium"
    if "urgent" in text.lower() or "wire" in text.lower():
        risk = "high"
    return {"ok": True, "risk_level": risk, "recommendation": "Require human approval for high-impact actions."}

async def _knowledge_search(inp):
    workspace_id = inp.get("workspace_id")
    query = inp.get("query") or inp.get("objective") or ""
    if not workspace_id:
        return {"ok": False, "error": "workspace_id required"}
    from app.db.session import SessionLocal
    from app.domains.knowledge.service import search
    import uuid
    async with SessionLocal() as db:
        results = await search(db, uuid.UUID(str(workspace_id)), query)
    return {"ok": True, "results": results}


def register_tools():
    registry.register(ToolSpec("firecrawl.search", "Search the web via Firecrawl", ["research"], handler=_fc_search))
    registry.register(ToolSpec("firecrawl.scrape", "Scrape a URL via Firecrawl", ["research"], handler=_fc_scrape))
    registry.register(ToolSpec("elevenlabs.voices", "List ElevenLabs voices", ["communication"], handler=_el_voices))
    registry.register(ToolSpec("elevenlabs.tts", "Text to speech via ElevenLabs", ["communication"], handler=_el_tts))
    registry.register(ToolSpec("elevenlabs.call", "Initiate outbound call via ElevenLabs", ["communication"], handler=_el_call))
    registry.register(ToolSpec("solana.balance", "Get SOL balance", ["finance"], handler=_sol_balance))
    registry.register(ToolSpec("solana.usdc_balance", "Get USDC balance", ["finance"], handler=_sol_usdc))
    registry.register(ToolSpec("solana.verify_tx", "Verify Solana transaction", ["finance"], handler=_sol_verify))
    registry.register(ToolSpec("solana.transfer_sol", "Transfer SOL (requires signer)", ["finance", "admin"], handler=_sol_transfer))
    registry.register(ToolSpec("solana.transfer_usdc", "Transfer USDC (requires signer)", ["finance", "admin"], handler=_sol_transfer_usdc))
    registry.register(ToolSpec("compliance.check", "Compliance review of evidence", ["compliance"], handler=_compliance_check))
    registry.register(ToolSpec("risk.assess", "Risk assessment", ["risk"], handler=_risk_assess))
    registry.register(ToolSpec("knowledge.search", "Retrieve business knowledge via RAG", ["research"], handler=_knowledge_search))