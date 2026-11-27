from fastapi import APIRouter, Depends, HTTPException, Request
from app.core.rate_limit import limiter, rate_limit
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import get_db
from app.models.identity import User, Organization, Membership, Workspace, Role
from app.schemas.identity import RegisterRequest, LoginRequest, TokenResponse, UserOut, OrganizationOut, WorkspaceOut
from app.core.security import hash_password, verify_password, create_access_token
from app.core.deps import get_current_user, get_token_payload
from pydantic import BaseModel
from app.models.agents import AgentConfig
from app.services.audit import record_audit
import re

router = APIRouter(prefix="/auth", tags=["auth"])


def slugify(name: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s or "workspace"


@router.post("/register", response_model=TokenResponse)
@limiter.limit(rate_limit("10/minute"))
async def register(request: Request, req: RegisterRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == req.email))
    if existing.scalar_one_or_none():
        raise HTTPException(400, "Email already registered")
    user = User(email=req.email, full_name=req.full_name, hashed_password=hash_password(req.password))
    db.add(user)
    await db.flush()
    org = Organization(name=req.organization_name, slug=slugify(req.organization_name) + "-" + __import__("uuid").uuid4().hex[:6])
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
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
@limiter.limit(rate_limit("20/minute"))
async def login(request: Request, req: LoginRequest, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where(User.email == req.email))
    user = res.scalar_one_or_none()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(401, "Invalid credentials")
    # find first membership/workspace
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