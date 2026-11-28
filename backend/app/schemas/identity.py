from pydantic import BaseModel, EmailStr
from uuid import UUID
from app.models.identity import Role


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    organization_name: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class GoogleLoginRequest(BaseModel):
    credential: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: UUID
    email: str
    full_name: str


class OrganizationOut(BaseModel):
    id: UUID
    name: str
    slug: str


class WorkspaceOut(BaseModel):
    id: UUID
    name: str
    slug: str
    organization_id: UUID