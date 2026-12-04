from fastapi import APIRouter, Depends, HTTPException, Request
from app.core.rate_limit import limiter, rate_limit
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import get_db
from app.models.identity import User, Organization, Membership, Workspace, Role
from app.models.procurement import Supplier, ProcurementRequest, ProcurementStatus
from app.models.tasks import Task, TaskStatus
from app.schemas.identity import RegisterRequest, LoginRequest, GoogleLoginRequest, TokenResponse, UserOut, OrganizationOut, WorkspaceOut
from app.core.security import hash_password, verify_password, create_access_token
from app.core.deps import get_current_user, get_token_payload
from pydantic import BaseModel
from app.models.agents import AgentConfig
from app.services.audit import record_audit
import re
import secrets
from app.core.config import get_settings

router = APIRouter(prefix="/auth", tags=["auth"])


def slugify(name: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s or "workspace"


async def create_org_for_user(db: AsyncSession, user: User, org_name: str) -> str:
    """Creates org + owner membership + default workspace + default agents. Returns a JWT."""
    org = Organization(name=org_name, slug=slugify(org_name) + "-" + __import__("uuid").uuid4().hex[:6])
    db.add(org)
    await db.flush()
    mem = Membership(user_id=user.id, organization_id=org.id, role=Role.owner)
    db.add(mem)
    ws = Workspace(organization_id=org.id, name="Default", slug="default")
    db.add(ws)
    await db.flush()
    defaults = [
        ("Chief Agent", "chief", ["firecrawl.search", "firecrawl.scrape", "elevenlabs.call", "solana.usdc_balance"], "Coordinates operations and delegates work."),
        ("Research Agent", "research", ["knowledge.search", "firecrawl.search", "firecrawl.scrape"], "Investigates markets and suppliers."),
        ("Sourcing Agent", "sourcing", ["knowledge.search", "firecrawl.search"], "Identifies suppliers and compares offers."),
        ("Negotiation Agent", "negotiation", ["elevenlabs.call", "elevenlabs.tts"], "Contacts and negotiates with suppliers."),
        ("Compliance Agent", "compliance", ["compliance.check"], "Reviews documentation and risk."),
        ("Logistics Agent", "logistics", [], "Coordinates shipping and delivery."),
        ("Settlement Agent", "settlement", ["solana.usdc_balance", "solana.verify_tx"], "Manages payments and escrow."),
        ("Risk Agent", "risk", ["risk.assess"], "Evaluates risks and evidence."),
    ]
    for name, role, tools, prompt in defaults:
        db.add(AgentConfig(workspace_id=ws.id, name=name, role=role, system_prompt=prompt, model="gpt-4o-mini", tools=tools, permissions={"read": True}))
    await db.commit()
    await record_audit(db, ws.id, str(user.id), "workspace.created", str(ws.id), {"organization": org.name})
    token = create_access_token(str(user.id), extra={"org_id": str(org.id), "ws_id": str(ws.id), "role": Role.owner.value})
    return token


@router.post("/register", response_model=TokenResponse)
@limiter.limit(rate_limit("10/minute"))
async def register(request: Request, req: RegisterRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == req.email))
    if existing.scalar_one_or_none():
        raise HTTPException(400, "Email already registered")
    user = User(email=req.email, full_name=req.full_name, hashed_password=hash_password(req.password))
    db.add(user)
    await db.flush()
    token = await create_org_for_user(db, user, req.organization_name)
    return TokenResponse(access_token=token)


async def _token_for_user(db: AsyncSession, user: User) -> str:
    # find first membership/workspace
    mres = await db.execute(select(Membership).where(Membership.user_id == user.id))
    mem = mres.scalars().first()
    org_id = str(mem.organization_id) if mem else None
    ws_id = None
    if mem:
        wres = await db.execute(select(Workspace).where(Workspace.organization_id == mem.organization_id))
        ws = wres.scalars().first()
        ws_id = str(ws.id) if ws else None
    return create_access_token(str(user.id), extra={"org_id": org_id, "ws_id": ws_id, "role": (mem.role.value if mem else "viewer")})


DEMO_EMAIL = "demo@mako.ai"


async def _ensure_demo(db: AsyncSession) -> User:
    """Ensure the public demo account exists with a workspace and sample data."""
    res = await db.execute(select(User).where(User.email == DEMO_EMAIL))
    user = res.scalar_one_or_none()
    if not user:
        user = User(email=DEMO_EMAIL, full_name="Demo User", hashed_password=hash_password(__import__("secrets").token_urlsafe(32)))
        db.add(user)
        await db.flush()
        await create_org_for_user(db, user, "MAKO Demo")
    # ensure membership/workspace
    mres = await db.execute(select(Membership).where(Membership.user_id == user.id))
    mem = mres.scalars().first()
    if not mem:
        await create_org_for_user(db, user, "MAKO Demo")
        mres = await db.execute(select(Membership).where(Membership.user_id == user.id))
        mem = mres.scalars().first()
    wres = await db.execute(select(Workspace).where(Workspace.organization_id == mem.organization_id))
    ws = wres.scalars().first()
    if ws is None:
        ws = Workspace(organization_id=mem.organization_id, name="Default", slug="default")
        db.add(ws)
        await db.flush()
    # seed sample data once (only if no suppliers yet)
    sres = await db.execute(select(Supplier).where(Supplier.workspace_id == ws.id))
    if not sres.scalars().first():
        samples = [
            ("Acme Solar", "https://acme-solar.example", "Costa Rica", "sales@acme-solar.example"),
            ("Global Panels Co.", "https://globalpanels.example", "China", "export@globalpanels.example"),
            ("Iberia Energy", "https://iberiaenergy.example", "Spain", "info@iberiaenergy.example"),
        ]
        for name, site, country, email in samples:
            db.add(Supplier(workspace_id=ws.id, name=name, website=site, country=country, contact_email=email, verified=True, source="demo"))
        pr = ProcurementRequest(workspace_id=ws.id, title="200 industrial solar panels", description="Need 200 industrial solar panels, best total cost delivered to Costa Rica.", quantity=200, unit="panel", budget_usd=120000, destination="Costa Rica", status=ProcurementStatus.sourcing)
        db.add(pr)
        db.add(Task(workspace_id=ws.id, title="Source solar panel suppliers", objective="Find and compare industrial solar panel suppliers for Costa Rica delivery.", assigned_agent="sourcing", status=TaskStatus.pending))
        await db.commit()
    return user


@router.post("/login", response_model=TokenResponse)
@limiter.limit(rate_limit("20/minute"))
async def login(request: Request, req: LoginRequest, db: AsyncSession = Depends(get_db)):
    email = (req.email or "").strip().lower()
    if email == DEMO_EMAIL:
        user = await _ensure_demo(db)
        token = await _token_for_user(db, user)
        return TokenResponse(access_token=token)
    res = await db.execute(select(User).where(User.email == req.email))
    user = res.scalar_one_or_none()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(401, "Invalid credentials")
    token = await _token_for_user(db, user)
    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserOut)
async def me(user=Depends(get_current_user)):
    return UserOut(id=user.id, email=user.email, full_name=user.full_name)


class ProfileUpdate(BaseModel):
    full_name: str | None = None


@router.patch("/profile", response_model=UserOut)
async def update_profile(req: ProfileUpdate, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    if req.full_name is not None:
        user.full_name = req.full_name
    await db.commit()
    await db.refresh(user)
    return UserOut(id=user.id, email=user.email, full_name=user.full_name)


@router.post("/google", response_model=TokenResponse)
@limiter.limit(rate_limit("20/minute"))
async def google_login(request: Request, req: GoogleLoginRequest, db: AsyncSession = Depends(get_db)):
    settings = get_settings()
    if not settings.GOOGLE_CLIENT_ID.strip():
        raise HTTPException(503, "Google login not configured")
    try:
        from google.oauth2 import id_token as google_id_token
        from google.auth.transport import requests as google_requests
        info = google_id_token.verify_oauth2_token(req.credential, google_requests.Request(), settings.GOOGLE_CLIENT_ID)
    except Exception:
        raise HTTPException(401, "Invalid Google credential")
    email = (info.get("email") or "").lower()
    if not email or not info.get("email_verified"):
        raise HTTPException(401, "Google email not verified")
    res = await db.execute(select(User).where(User.email == email))
    user = res.scalar_one_or_none()
    if user and not user.is_active:
        raise HTTPException(403, "Account disabled")
    if not user:
        name = info.get("name") or email.split("@")[0]
        # random password: Google accounts cannot log in with a password
        user = User(email=email, full_name=name, hashed_password=hash_password(__import__("secrets").token_urlsafe(32)))
        db.add(user)
        await db.flush()
        org = Organization(name=name or email, slug=slugify(name or email) + "-" + __import__("uuid").uuid4().hex[:6])
        db.add(org)
        await db.flush()
        mem = Membership(user_id=user.id, organization_id=org.id, role=Role.owner)
        db.add(mem)
        ws = Workspace(organization_id=org.id, name="Default", slug="default")
        db.add(ws)
        await db.flush()
        from app.models.agents import AgentConfig
        defaults = [
            ("Chief Agent", "chief", ["firecrawl.search", "firecrawl.scrape", "elevenlabs.call", "solana.usdc_balance"], "Coordinates operations and delegates work."),
            ("Research Agent", "research", ["knowledge.search", "firecrawl.search", "firecrawl.scrape"], "Investigates markets and suppliers."),
            ("Sourcing Agent", "sourcing", ["knowledge.search", "firecrawl.search"], "Identifies suppliers and compares offers."),
            ("Negotiation Agent", "negotiation", ["elevenlabs.call", "elevenlabs.tts"], "Contacts and negotiates with suppliers."),
            ("Compliance Agent", "compliance", ["compliance.check"], "Reviews documentation and risk."),
            ("Logistics Agent", "logistics", [], "Coordinates shipping and delivery."),
            ("Settlement Agent", "settlement", ["solana.usdc_balance", "solana.verify_tx"], "Manages payments and escrow."),
            ("Risk Agent", "risk", ["risk.assess"], "Evaluates risks and evidence."),
        ]
        for name, role, tools, prompt in defaults:
            db.add(AgentConfig(workspace_id=ws.id, name=name, role=role, system_prompt=prompt, model="gpt-4o-mini", tools=tools, permissions={"read": True}))
        await record_audit(db, ws.id, str(user.id), "workspace.created", str(ws.id), {"organization": org.name, "provider": "google"})
        await db.commit()

    mres = await db.execute(select(Membership).where(Membership.user_id == user.id))
    mem = mres.scalars().first()
    org_id = str(mem.organization_id) if mem else None
    ws_id = None
    if mem:
        wres = await db.execute(select(Workspace).where(Workspace.organization_id == mem.organization_id))
        ws = wres.scalars().first()
        ws_id = str(ws.id) if ws else None
    token = create_access_token(str(user.id), extra={"org_id": org_id, "ws_id": ws_id, "role": (mem.role.value if mem else "viewer")})
    return TokenResponse(access_token=token)

        user = User(email=email, full_name=name, hashed_password=hash_password(secrets.token_urlsafe(32)))
        db.add(user)
        await db.flush()
        token = await create_org_for_user(db, user, f"{name}'s workspace")
        return TokenResponse(access_token=token)
    return TokenResponse(access_token=await _token_for_user(db, user))

@router.get("/google/login")
async def google_login_redirect():
    import secrets
    from urllib.parse import urlencode
    from fastapi.responses import RedirectResponse
    from app.core.config import get_settings
    s = get_settings()
    if not s.GOOGLE_CLIENT_ID:
        raise HTTPException(503, "Google OAuth not configured")
    state = secrets.token_urlsafe(24)
    params = {
        "client_id": s.GOOGLE_CLIENT_ID,
        "redirect_uri": s.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "offline",
        "prompt": "consent",
        "state": state,
    }
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode(params)
    resp = RedirectResponse(url=url, status_code=302)
    resp.set_cookie("mako_oauth_state", state, httponly=True, samesite="lax", max_age=600)
    return resp


@router.get("/google/callback")
async def google_callback(code: str = None, state: str = None, error: str = None, request: Request = None, db: AsyncSession = Depends(get_db)):
    from fastapi.responses import RedirectResponse
    from app.core.config import get_settings
    s = get_settings()
    if error:
        return RedirectResponse(url=f"{s.FRONTEND_URL}?oauth_error={error}", status_code=302)
    if not code:
        raise HTTPException(400, "Missing code")
    cookie_state = request.cookies.get("mako_oauth_state") if request else None
    if not state or not cookie_state or state != cookie_state:
        raise HTTPException(400, "Invalid state")

    import httpx
    async with httpx.AsyncClient() as client:
        token_resp = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": s.GOOGLE_CLIENT_ID,
                "client_secret": s.GOOGLE_CLIENT_SECRET,
                "redirect_uri": s.GOOGLE_REDIRECT_URI,
                "grant_type": "authorization_code",
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        if token_resp.status_code != 200:
            raise HTTPException(400, "Token exchange failed")
        tokens = token_resp.json()
        access_token = tokens.get("access_token")
        userinfo_resp = await client.get(
            "https://openidconnect.googleapis.com/v1/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        if userinfo_resp.status_code != 200:
            raise HTTPException(400, "Failed to fetch user info")
        info = userinfo_resp.json()

    email = info.get("email")
    full_name = info.get("name") or email
    if not email:
        raise HTTPException(400, "No email from Google")

    res = await db.execute(select(User).where(User.email == email))
    user = res.scalar_one_or_none()
    if user is None:
        user = User(email=email, full_name=full_name, hashed_password=hash_password(__import__("secrets").token_urlsafe(32)))
        db.add(user)
        await db.flush()
        org = Organization(name=full_name or email, slug=slugify(full_name or email) + "-" + __import__("uuid").uuid4().hex[:6])
        db.add(org)
        await db.flush()
        mem = Membership(user_id=user.id, organization_id=org.id, role=Role.owner)
        db.add(mem)
        ws = Workspace(organization_id=org.id, name="Default", slug="default")
        db.add(ws)
        await db.flush()
        from app.models.agents import AgentConfig
        defaults = [
            ("Chief Agent", "chief", ["firecrawl.search", "firecrawl.scrape", "elevenlabs.call", "solana.usdc_balance"], "Coordinates operations and delegates work."),
            ("Research Agent", "research", ["knowledge.search", "firecrawl.search", "firecrawl.scrape"], "Investigates markets and suppliers."),
            ("Sourcing Agent", "sourcing", ["knowledge.search", "firecrawl.search"], "Identifies suppliers and compares offers."),
            ("Negotiation Agent", "negotiation", ["elevenlabs.call", "elevenlabs.tts"], "Contacts and negotiates with suppliers."),
            ("Compliance Agent", "compliance", ["compliance.check"], "Reviews documentation and risk."),
            ("Logistics Agent", "logistics", [], "Coordinates shipping and delivery."),
            ("Settlement Agent", "settlement", ["solana.usdc_balance", "solana.verify_tx"], "Manages payments and escrow."),
            ("Risk Agent", "risk", ["risk.assess"], "Evaluates risks and evidence."),
        ]
        for name, role, tools, prompt in defaults:
            db.add(AgentConfig(workspace_id=ws.id, name=name, role=role, system_prompt=prompt, model="gpt-4o-mini", tools=tools, permissions={"read": True}))
        await record_audit(db, ws.id, str(user.id), "workspace.created", str(ws.id), {"organization": org.name, "provider": "google"})
        await db.commit()

    mres = await db.execute(select(Membership).where(Membership.user_id == user.id))
    mem = mres.scalars().first()
    org_id = str(mem.organization_id) if mem else None
    ws_id = None
    if mem:
        wres = await db.execute(select(Workspace).where(Workspace.organization_id == mem.organization_id))
        ws = wres.scalars().first()
        ws_id = str(ws.id) if ws else None
    token = create_access_token(str(user.id), extra={"org_id": org_id, "ws_id": ws_id, "role": (mem.role.value if mem else "viewer")})
    redirect_url = f"{s.FRONTEND_URL}?access_token={token}"
    resp = RedirectResponse(url=redirect_url, status_code=302)
    resp.delete_cookie("mako_oauth_state")
    return resp
