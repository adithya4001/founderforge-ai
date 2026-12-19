import hashlib
import hmac
import base64
import json
import time
from typing import List, Dict, Any
from fastapi import Header, HTTPException, Depends
from app.config import settings
from app.database import get_db

def hash_password(password: str) -> str:
    salt = settings.SECRET_KEY.encode("utf-8")
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000).hex()

def verify_password(password: str, stored_hash: str) -> bool:
    return hmac.compare_digest(hash_password(password), stored_hash)

def create_access_token(email: str, full_name: str) -> str:
    payload = {
        "email": email.lower(),
        "full_name": full_name,
        "iat": int(time.time()),
        "exp": int(time.time()) + 86400 * 7,
    }
    payload_b64 = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode()
    sig = hmac.new(
        settings.SECRET_KEY.encode(), payload_b64.encode(), hashlib.sha256
    ).hexdigest()
    return f"{payload_b64}.{sig}"

def decode_access_token(token: str) -> Dict[str, Any]:
    try:
        payload_b64, sig = token.split(".")
        expected_sig = hmac.new(
            settings.SECRET_KEY.encode(), payload_b64.encode(), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            raise ValueError("Invalid signature")
        payload = json.loads(base64.urlsafe_b64decode(payload_b64.encode()).decode())
        if payload.get("exp", 0) < time.time():
            raise ValueError("Token expired")
        return payload
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired authentication token")

def get_current_user(authorization: str = Header(None)) -> Dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing Bearer token")
    token = authorization.split(" ", 1)[1].strip()
    return decode_access_token(token)

def verify_workspace_role(workspace_id: str, user_email: str, allowed_roles: List[str]):
    with get_db() as conn:
        ws = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not ws:
            raise HTTPException(status_code=404, detail="Workspace not found")

        membership = conn.execute(
            "SELECT role FROM memberships WHERE workspace_id = ? AND user_email = ?",
            (workspace_id, user_email.lower()),
        ).fetchone()

        if not membership:
            raise HTTPException(
                status_code=403,
                detail="Zero-Leak Isolation: You are not a member of this startup workspace.",
            )

        role = membership["role"]
        if role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail=f"IAM Access Denied: Your role '{role.upper()}' lacks permission. Required: {', '.join(r.upper() for r in allowed_roles)}.",
            )
        return dict(ws), role
