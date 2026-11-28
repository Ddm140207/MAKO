import pytest
from app.integrations.firecrawl import FirecrawlAdapter
from app.integrations.elevenlabs import ElevenLabsAdapter
from app.integrations.solana import SolanaAdapter

def test_firecrawl_not_configured():
    a = FirecrawlAdapter()
    # force unconfigured by empty key
    a.settings.FIRECRAWL_API_KEY = ""
    assert a.configured is False
    r = a.search("test")
    assert r["configured"] is False

def test_elevenlabs_not_configured():
    a = ElevenLabsAdapter()
    a.settings.ELEVENLABS_API_KEY = ""
    assert a.configured is False
    r = a.list_voices()
    assert r["configured"] is False

import asyncio

@pytest.mark.asyncio
async def test_solana_status_and_balance():
    a = SolanaAdapter()
    st = a.status()
    assert "rpc_url" in st
    # devnet public address (system program) should return balance
    r = await a.get_balance_sol("11111111111111111111111111111111")
    assert "ok" in r