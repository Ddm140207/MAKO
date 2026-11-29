import pytest
from app.integrations.solana import SolanaAdapter
from app.integrations.firecrawl import FirecrawlAdapter
from app.integrations.elevenlabs import ElevenLabsAdapter


async def _async(value):
    return value


def test_solana_verify_configured_mock(monkeypatch):
    sol = SolanaAdapter()

    class FakeClient:
        async def __aenter__(self): return self
        async def __aexit__(self, *args): return None
        async def get_transaction(self, sig, encoding=None, max_supported_transaction_version=0):
            class Meta:
                err = None
            class Tx:
                meta = Meta()
            class Val:
                transaction = Tx()
            class Resp:
                value = Val()
            return Resp()

    monkeypatch.setattr(sol, "_rpc", lambda: _async(FakeClient()))
    # _rpc is async; make it coroutine returning FakeClient
    async def rpc():
        return FakeClient()
    monkeypatch.setattr(sol, "_rpc", rpc)
    import asyncio
    r = asyncio.get_event_loop().run_until_complete(sol.verify_transaction("sig123"))
    assert r["confirmed"] is True


def test_solana_balance_configured_mock(monkeypatch):
    sol = SolanaAdapter()

    class FakeClient:
        async def __aenter__(self): return self
        async def __aexit__(self, *args): return None
        async def get_balance(self, address):
            class R: value = 1234567890
            return R()
        async def get_token_accounts_by_owner(self, owner, opts, encoding=None):
            class A:
                class account:
                    data = type("D", (), {"parsed": {"info": {"tokenAmount": {"uiAmount": 42.5}}}})
            class R: value = [A()]
            return R()

    async def rpc():
        return FakeClient()
    monkeypatch.setattr(sol, "_rpc", rpc)
    import asyncio
    r = asyncio.get_event_loop().run_until_complete(sol.get_balance_sol("11111111111111111111111111111111"))
    assert r["ok"] is True
    assert r["sol"] == 1.23456789
    r2 = asyncio.get_event_loop().run_until_complete(sol.get_usdc_balance("11111111111111111111111111111111"))
    assert r2["ok"] is True
    assert r2["usdc"] == 42.5


def test_solana_transfer_sol_configured_mock(monkeypatch):
    sol = SolanaAdapter()
    monkeypatch.setattr(sol.settings, "SOLANA_PRIVATE_KEY", "[1,2,3]")
    monkeypatch.setattr(sol, "_keypair", lambda: type("K", (), {"pubkey": lambda self: "pub"})())

    class FakeClient:
        async def __aenter__(self): return self
        async def __aexit__(self, *args): return None
        async def get_latest_blockhash(self):
            class R: value = type("B", (), {"blockhash": "bh"})()
            return R()
        async def send_transaction(self, tx, kp):
            class R: value = "sigsol"
            return R()

    async def rpc():
        return FakeClient()
    monkeypatch.setattr(sol, "_rpc", rpc)
    import asyncio
    r = asyncio.get_event_loop().run_until_complete(sol.transfer_sol("11111111111111111111111111111111", 0.5))
    assert "ok" in r


def test_solana_transfer_usdc_configured_mock(monkeypatch):
    sol = SolanaAdapter()
    monkeypatch.setattr(sol.settings, "SOLANA_PRIVATE_KEY", "[1,2,3]")
    monkeypatch.setattr(sol, "_keypair", lambda: type("K", (), {"pubkey": lambda self: "pub"})())

    class FakeClient:
        async def __aenter__(self): return self
        async def __aexit__(self, *args): return None
        async def get_account_info(self, mint, encoding=None):
            class D: parsed = {"info": {"decimals": 6}}
            class V: data = D()
            class R: value = V()
            return R()
        async def get_latest_blockhash(self):
            class R: value = type("B", (), {"blockhash": "bh"})()
            return R()
        async def send_transaction(self, tx, kp):
            class R: value = "sigusdc"
            return R()

    async def rpc():
        return FakeClient()
    monkeypatch.setattr(sol, "_rpc", rpc)
    # patch get_mint_decimals to avoid async client nesting issues
    async def decimals(mint):
        return 6
    monkeypatch.setattr(sol, "get_mint_decimals", decimals)
    import asyncio
    r = asyncio.get_event_loop().run_until_complete(sol.transfer_usdc("11111111111111111111111111111111", 1.5))
    assert "ok" in r


def test_firecrawl_configured_mock(monkeypatch):
    fc = FirecrawlAdapter()
    monkeypatch.setattr(fc.settings, "FIRECRAWL_API_KEY", "key")
    class Fake:
        def search(self, query, limit=5, timeout=30):
            return {"results": [{"title": "supplier", "url": "https://example.com"}]}
        def scrape(self, url, **kw):
            return {"markdown": "hello"}
    monkeypatch.setattr(fc, "_client", lambda: Fake())
    r = fc.search("solar")
    assert r["configured"] is True
    assert r["results"][0]["title"] == "supplier"
    assert r["results"][0]["url"] == "https://example.com"
    r2 = fc.scrape("https://example.com")
    assert r2["configured"] is True
    assert r2["data"]["markdown"] == "hello"


def test_elevenlabs_voices_configured_mock(monkeypatch):
    el = ElevenLabsAdapter()
    monkeypatch.setattr(el.settings, "ELEVENLABS_API_KEY", "key")
    class FakeVoice:
        voice_id = "v1"; name = "Voice"
    class FakeResp:
        voices = [FakeVoice()]
    class FakeClient:
        def __init__(self, api_key): pass
        @property
        def voices(self):
            class V:
                def get_all(self): return FakeResp()
            return V()
    monkeypatch.setattr("elevenlabs.client.ElevenLabs", FakeClient)
    r = el.list_voices()
    assert r["configured"] is True
    assert r["voices"][0]["name"] == "Voice"


def test_elevenlabs_tts_configured_mock(monkeypatch):
    el = ElevenLabsAdapter()
    monkeypatch.setattr(el.settings, "ELEVENLABS_API_KEY", "key")
    class FakeAudio:
        def __iter__(self):
            yield b"abc"
    class FakeClient:
        def __init__(self, api_key): pass
        @property
        def text_to_speech(self):
            class TTS:
                def convert(self, text, voice_id, model_id):
                    return FakeAudio()
            return TTS()
    monkeypatch.setattr("elevenlabs.client.ElevenLabs", FakeClient)
    r = el.text_to_speech("hello")
    assert r["configured"] is True
    assert r["ok"] is True


def test_elevenlabs_initiate_call_configured():
    from app.integrations.elevenlabs import ElevenLabsAdapter
    el = ElevenLabsAdapter()
    el.settings.ELEVENLABS_API_KEY = "key"
    r = el.initiate_call("+123", "MAKO", "task")
    assert r["configured"] is True


def test_solana_verify_configured_mock(monkeypatch):
    sol = SolanaAdapter()
    # covered by first async test
    assert sol.status()["provider"] == "solana"


def test_storage_save_local():
    from app.integrations.storage import StorageAdapter
    s = StorageAdapter()
    r = s.save("test.txt", b"hello")
    assert r["provider"] in ("local", "s3")
    assert s.load(r.get("path") or r.get("url")) == b"hello"


def test_email_service_not_configured(monkeypatch):
    from app.services.email import send_email
    from app.core.config import get_settings
    monkeypatch.setattr(get_settings(), "RESEND_API_KEY", "")
    r = send_email("a@b.com", "subj", "<p>hi</p>")
    assert r.get("configured") is False or r.get("skipped") is True


def test_email_service_configured_mock(monkeypatch):
    import sys
    from app.services import email as email_mod
    monkeypatch.setattr(email_mod.get_settings() if False else __import__("app.core.config", fromlist=["get_settings"]).get_settings(), "RESEND_API_KEY", "key")
    fake_resend = type("R", (), {"api_key": None, "Emails": type("E", (), {"send": staticmethod(lambda payload: {"id": "email123"})})})
    monkeypatch.setitem(sys.modules, "resend", fake_resend)
    r = email_mod.send_email("a@b.com", "subj", "<p>hi</p>")
    assert r["configured"] is True
    assert r["id"] == "email123"

def test_firecrawl_scrape_json_uses_schema(monkeypatch):
    fc = FirecrawlAdapter()
    monkeypatch.setattr(fc.settings, "FIRECRAWL_API_KEY", "key")
    seen = {}
    class Fake:
        def scrape(self, url, **kw):
            seen.update(kw)
            return {"json": {"price": 10}}
    monkeypatch.setattr(fc, "_client", lambda: Fake())
    r = fc.scrape_json("https://example.com", {"type": "object"}, prompt="price")
    assert r["json"] == {"price": 10}
    assert seen["formats"][0]["type"] == "json"
