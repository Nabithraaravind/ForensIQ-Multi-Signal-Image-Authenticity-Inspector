from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr

from services import auth as auth_service

router = APIRouter()
security = HTTPBearer(auto_error=False)


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    name: str = ""
    role: str = "investigator"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


def get_current_user(
    creds: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    if not creds or not creds.credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = auth_service.decode_token(creds.credentials)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return {
        "email": payload["sub"],
        "name": payload.get("name", ""),
        "role": payload.get("role", "investigator"),
    }


def get_optional_user(
    creds: HTTPAuthorizationCredentials = Depends(security),
) -> dict | None:
    if not creds or not creds.credentials:
        return None
    payload = auth_service.decode_token(creds.credentials)
    if not payload or "sub" not in payload:
        return None
    return {
        "email": payload["sub"],
        "name": payload.get("name", ""),
        "role": payload.get("role", "investigator"),
    }


@router.post("/auth/register", response_model=AuthResponse)
def register(req: RegisterRequest):
    try:
        user = auth_service.register_user(req.email, req.password, req.name, req.role)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    token = auth_service.create_access_token({
        "sub": user["email"],
        "name": user["name"],
        "role": user["role"],
    })
    return AuthResponse(access_token=token, user=user)


@router.post("/auth/login", response_model=AuthResponse)
def login(req: LoginRequest):
    user = auth_service.authenticate_user(req.email, req.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = auth_service.create_access_token({
        "sub": user["email"],
        "name": user["name"],
        "role": user["role"],
    })
    return AuthResponse(access_token=token, user=user)


@router.get("/auth/me")
def me(user: dict = Depends(get_current_user)):
    return user
