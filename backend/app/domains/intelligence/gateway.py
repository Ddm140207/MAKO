from __future__ import annotations
from typing import Any
from app.core.config import get_settings


class LLMGateway:
    def __init__(self):
        self.settings = get_settings()

    @property
    def configured(self) -> bool:
        return self.settings.llm_configured

    def status(self) -> dict[str, Any]:
        return {"configured": self.configured, "default_model": self.settings.LLM_DEFAULT_MODEL, "openrouter": bool(self.settings.OPENROUTER_API_KEY.strip())}

    async def complete(self, prompt: str, system: str | None = None, model: str | None = None, json_mode: bool = False) -> dict[str, Any]:
        if not self.configured:
            return {"configured": False, "error": "No LLM API key configured", "text": None}
        model = model or self.settings.LLM_DEFAULT_MODEL
        result: dict[str, Any]
        providers = []
        if self.settings.OPENROUTER_API_KEY.strip():
            providers.append("openrouter")
        if self.settings.OPENAI_API_KEY.strip():
            providers.append("openai")
        if self.settings.ANTHROPIC_API_KEY.strip():
            providers.append("anthropic")

        last_error = None
        for provider in providers:
            try:
                if provider in ("openrouter", "openai"):
                    from openai import AsyncOpenAI
                    api_key = self.settings.OPENROUTER_API_KEY if provider == "openrouter" else self.settings.OPENAI_API_KEY
                    base_url = "https://openrouter.ai/api/v1" if provider == "openrouter" else None
                    client = AsyncOpenAI(api_key=api_key, base_url=base_url)
                    request_model = model
                    if provider == "openrouter" and "/" not in request_model:
                        request_model = f"openai/{request_model}"
                    messages = []
                    if system:
                        messages.append({"role": "system", "content": system})
                    messages.append({"role": "user", "content": prompt})
                    kwargs = {"model": request_model, "messages": messages}
                    if json_mode:
                        kwargs["response_format"] = {"type": "json_object"}
                    resp = await client.chat.completions.create(**kwargs)
                    text = resp.choices[0].message.content
                    usage = getattr(resp, "usage", None)
                    result = {"configured": True, "provider": provider, "model": request_model, "text": text, "usage": (usage.model_dump() if usage and hasattr(usage, "model_dump") else None)}
                    break
                else:
                    import anthropic
                    client = anthropic.AsyncAnthropic(api_key=self.settings.ANTHROPIC_API_KEY)
                    resp = await client.messages.create(
                        model="claude-3-5-sonnet-latest",
                        max_tokens=1024,
                        system=system or "",
                        messages=[{"role": "user", "content": prompt}],
                    )
                    text = resp.content[0].text if resp.content else ""
                    result = {"configured": True, "provider": "anthropic", "model": "claude", "text": text, "usage": getattr(resp, "usage", None)}
                    break
            except Exception as e:
                last_error = str(e)
                continue
        else:
            result = {"configured": True, "error": last_error or "all providers failed", "text": None}

        if self.settings.LANGFUSE_PUBLIC_KEY and self.settings.LANGFUSE_SECRET_KEY:
            try:
                from langfuse import Langfuse
                lf = Langfuse(public_key=self.settings.LANGFUSE_PUBLIC_KEY, secret_key=self.settings.LANGFUSE_SECRET_KEY, host=self.settings.LANGFUSE_HOST)
                trace = lf.trace(name="mako.llm.complete", input={"prompt": prompt, "system": system, "model": model})
                trace.generation(name="completion", model=result.get("model"), output=result.get("text"))
                lf.flush()
            except Exception:
                pass
        return result

    async def complete_structured(self, prompt: str, schema, system: str | None = None, model: str | None = None) -> dict[str, Any]:
        if not self.configured:
            return {"configured": False, "error": "No LLM API key configured", "data": None}
        model = model or self.settings.LLM_DEFAULT_MODEL
        schema_json = getattr(schema, "model_json_schema", lambda: schema)()
        instruction = f"Return a JSON object matching this schema: {schema_json}"
        full_prompt = f"{prompt}\n\n{instruction}"
        res = await self.complete(full_prompt, system=system, model=model, json_mode=True)
        if res.get("error"):
            return {"configured": True, "error": res["error"], "data": None}
        text = res.get("text") or ""
        try:
            import json
            from pydantic import BaseModel
            data = json.loads(text)
            if isinstance(schema, type) and issubclass(schema, BaseModel):
                validated = schema.model_validate(data)
                return {"configured": True, "model": res.get("model"), "data": validated.model_dump()}
            return {"configured": True, "model": res.get("model"), "data": data}
        except Exception as e:
            return {"configured": True, "error": f"structured parse failed: {e}", "data": None}