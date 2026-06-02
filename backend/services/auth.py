"""JWT authentication — register, login, verify."""

from __future__ import annotations

import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

import bcrypt
from jose import JWTError, jwt

USERS_FILE = Path(__file__).resolve().parent.parent / "data" / "users.json"
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "forensiq-dev-secret-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

VALID_ROLES = frozenset({"student", "investigator", "journalist", "citizen"})
DEFAULT_ROLE = "investigator"


def _load_users() -> dict:
    if not USERS_FILE.exists():
        return {}
    try:
        with open(USERS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return {}


def _save_users(users: dict) -> None:
    USERS_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(USERS_FILE, "w", encoding="utf-8") as f:
        json.dump(users, f, indent=2)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def register_user(email: str, password: str, name: str = "", role: str = DEFAULT_ROLE) -> dict:
    email = email.strip().lower()
    if len(password) < 6:
        raise ValueError("Password must be at least 6 characters")
    role = (role or DEFAULT_ROLE).strip().lower()
    if role not in VALID_ROLES:
        raise ValueError(f"Invalid role. Choose one of: {', '.join(sorted(VALID_ROLES))}")
    users = _load_users()
    if email in users:
        raise ValueError("Email already registered")
    user = {
        "email": email,
        "name": name.strip() or email.split("@")[0],
        "password_hash": hash_password(password),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "role": role,
    }
    users[email] = user
    _save_users(users)
    return {"email": email, "name": user["name"], "role": user["role"]}


def authenticate_user(email: str, password: str) -> Optional[dict]:
    email = email.strip().lower()
    users = _load_users()
    user = users.get(email)
    if not user or not verify_password(password, user["password_hash"]):
        return None
    return {"email": user["email"], "name": user["name"], "role": user.get("role", "investigator")}


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None
