from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uuid
from app.core.config import get_settings
from app.core.rate_limit import limiter
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.db.session import init_db
from app.services.tool_setup import register_tools
import structlog
from app.api.v1 import auth, tasks, operations, agents, suppliers, treasury, integrations, notifications, procurement, events, webhooks, approvals, calls, audit, members, subscriptions, organization, knowledge, voice

settings = get_settings()

if settings.SENTRY_DSN:
    import sentry_sdk
    sentry_sdk.init(dsn=settings.SENTRY_DSN)

# OpenTelemetry (optional)
try:
    from opentelemetry import trace
    from opentelemetry.sdk.resources import Resource
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor
    from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
    from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor
    from app.db.session import engine as _db_engine
    resource = Resource.create({"service.name": settings.APP_NAME})
    provider = TracerProvider(resource=resource)
    endpoint = getattr(settings, "OTEL_EXPORTER_OTLP_ENDPOINT", "")
    if endpoint:
        provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter(endpoint=endpoint)))
    trace.set_tracer_provider(provider)
    _otel_enabled = True
except Exception:
    _otel_enabled = False

structlog.configure(processors=[structlog.processors.JSONRenderer()])

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    register_tools()
    yield


app = FastAPI(title=settings.APP_NAME, version="1.0.0", lifespan=lifespan)
app.state.limiter = limiter

if globals().get("_otel_enabled"):
    try:
        from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
        from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor
        from app.db.session import engine as _db_engine
        FastAPIInstrumentor.instrument_app(app)
        SQLAlchemyInstrumentor().instrument(engine=_db_engine.sync_engine)
    except Exception:
        pass
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    import time
    rid = request.headers.get("x-request-id", str(uuid.uuid4()))
    start = time.time()
    response = await call_next(request)
    duration = round((time.time() - start) * 1000, 2)
    log = structlog.get_logger()
    log.info("request", method=request.method, path=request.url.path, status=response.status_code, duration_ms=duration, request_id=rid)
    response.headers["x-request-id"] = rid
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

prefix = settings.API_PREFIX
app.include_router(auth.router, prefix=prefix)
app.include_router(tasks.router, prefix=prefix)
app.include_router(operations.router, prefix=prefix)
app.include_router(agents.router, prefix=prefix)
app.include_router(suppliers.router, prefix=prefix)
app.include_router(treasury.router, prefix=prefix)
app.include_router(integrations.router, prefix=prefix)
app.include_router(notifications.router, prefix=prefix)
app.include_router(procurement.router, prefix=prefix)
app.include_router(events.router, prefix=prefix)
app.include_router(webhooks.router, prefix=prefix)
app.include_router(approvals.router, prefix=prefix)
app.include_router(calls.router, prefix=prefix)
app.include_router(audit.router, prefix=prefix)
app.include_router(members.router, prefix=prefix)
app.include_router(subscriptions.router, prefix=prefix)
app.include_router(organization.router, prefix=prefix)
app.include_router(knowledge.router, prefix=prefix)
app.include_router(voice.router, prefix=prefix)


@app.get("/api/health")
async def health():
    return {"status": "ok", "app": settings.APP_NAME, "env": settings.APP_ENV}


@app.get("/")
async def root():
    return {"name": settings.APP_NAME, "docs": "/docs"}


@app.get("/metrics")
async def metrics():
    from prometheus_client import generate_latest, CONTENT_TYPE_LATEST
    from fastapi.responses import Response
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)