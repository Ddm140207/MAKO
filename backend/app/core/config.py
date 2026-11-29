from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field
from functools import lru_cache


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "MAKO"
    APP_ENV: str = "development"
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001"
    APP_DEBUG: bool = True
    SECRET_KEY: str = "change-me-in-production"
    API_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "sqlite+aiosqlite:///./mako.db"
    REDIS_URL: str = "redis://localhost:6379/0"
    TEMPORAL_HOST: str = "localhost:7233"
    TEMPORAL_NAMESPACE: str = "default"

    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    OPENROUTER_API_KEY: str = ""
    LLM_DEFAULT_MODEL: str = "gpt-4o-mini"

    FIRECRAWL_API_KEY: str = ""
    ELEVENLABS_API_KEY: str = ""
    ELEVENLABS_AGENT_ID: str = ""
    ELEVENLABS_AGENT_PHONE_NUMBER_ID: str = ""
    ELEVENLABS_CALL_PROVIDER: str = "twilio"

    SOLANA_RPC_URL: str = "https://api.devnet.solana.com"
    SOLANA_PRIVATE_KEY: str = ""
    SOLANA_USDC_MINT: str = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU"
    MAKO_TREASURY_WALLET: str = ""
    MAKO_BILLING_WALLET: str = ""

    SENTRY_DSN: str = ""
    OTEL_EXPORTER_OTLP_ENDPOINT: str = ""
    RESEND_API_KEY: str = ""
    EMAIL_FROM: str = "MAKO <noreply@mako.ai>"
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "http://127.0.0.1:8000/api/v1/auth/google/callback"
    FRONTEND_URL: str = "http://127.0.0.1:3000/app"
    WEBHOOK_SECRET: str = ""
    LANGFUSE_PUBLIC_KEY: str = ""
    LANGFUSE_SECRET_KEY: str = ""
    LANGFUSE_HOST: str = "https://cloud.langfuse.com"


    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24

    @property
    def firecrawl_configured(self) -> bool:
        return bool(self.FIRECRAWL_API_KEY.strip())

    @property
    def elevenlabs_configured(self) -> bool:
        return bool(self.ELEVENLABS_API_KEY.strip())

    @property
    def elevenlabs_call_configured(self) -> bool:
        return bool(self.ELEVENLABS_API_KEY.strip() and self.ELEVENLABS_AGENT_ID.strip() and self.ELEVENLABS_AGENT_PHONE_NUMBER_ID.strip())

    @property
    def solana_signer_configured(self) -> bool:
        return bool(self.SOLANA_PRIVATE_KEY.strip())

    @property
    def llm_configured(self) -> bool:
        return bool(self.OPENAI_API_KEY.strip() or self.ANTHROPIC_API_KEY.strip() or self.OPENROUTER_API_KEY.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
