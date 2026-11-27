from __future__ import annotations
from typing import Any
from app.core.config import get_settings


class ElevenLabsAdapter:
    def __init__(self):
        self.settings = get_settings()

    @property
    def configured(self) -> bool:
        return self.settings.elevenlabs_configured

    def status(self) -> dict[str, Any]:
        return {"provider": "elevenlabs", "configured": self.configured}

    def list_voices(self) -> dict[str, Any]:
        if not self.configured:
            return {"configured": False, "error": "ELEVENLABS_API_KEY not set", "voices": []}
        try:
            from elevenlabs.client import ElevenLabs
            client = ElevenLabs(api_key=self.settings.ELEVENLABS_API_KEY)
            resp = client.voices.get_all()
            voices = [{"voice_id": v.voice_id, "name": v.name} for v in getattr(resp, "voices", [])]
            return {"configured": True, "voices": voices}
        except Exception as e:
            return {"configured": True, "error": str(e), "voices": []}

    def text_to_speech(self, text: str, voice_id: str = "21m00Tcm4TlvDq8ikWAM") -> dict[str, Any]:
        if not self.configured:
            return {"configured": False, "error": "ELEVENLABS_API_KEY not set"}
        try:
            from elevenlabs.client import ElevenLabs
            client = ElevenLabs(api_key=self.settings.ELEVENLABS_API_KEY)
            audio = client.text_to_speech.convert(text=text, voice_id=voice_id, model_id="eleven_multilingual_v2")
            # audio is generator of bytes
            data = b"".join(audio) if hasattr(audio, "__iter__") else audio
            return {"configured": True, "bytes": len(data) if isinstance(data, (bytes, bytearray)) else 0, "ok": True}
        except Exception as e:
            return {"configured": True, "error": str(e), "ok": False}

    def initiate_call(self, to_number: str, agent_name: str, task_id: str | None = None) -> dict[str, Any]:
        # ElevenLabs Conversational AI outbound calls require agent/phone config; expose contract.
        if not self.configured:
            return {"configured": False, "error": "ELEVENLABS_API_KEY not set", "call_id": None}
        return {
            "configured": True,
            "note": "Outbound call requires a configured ElevenLabs Conversational AI agent and phone number. Contract accepted.",
            "to_number": to_number,
            "agent_name": agent_name,
            "task_id": task_id,
            "call_id": None,
        }