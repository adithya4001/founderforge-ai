import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from app.models.schemas import RegisterReq, LoginReq
from app.core.auth import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register")
def register(req: RegisterReq):
    email = req.email.strip().lower()
    if "@" not in email or len(req.password) < 4:
        raise HTTPException(status_code=400, detail="Valid email and password (min 4 chars) required.")

    user_id = str(uuid.uuid4())[:10]
    now = datetime.now(timezone.utc).isoformat()
    pw_hash = hash_password(req.password)

    with get_db() as conn:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Email already registered. Please log in.")
        conn.execute(
            "INSERT INTO users (id, email, full_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
            (user_id, email, req.full_name.strip(), pw_hash, now),
        )
        conn.commit()

    token = create_access_token(email, req.full_name.strip())
    return {
        "access_token": token,
        "user": {"id": user_id, "email": email, "full_name": req.full_name.strip()},
    }

@router.post("/login")
def login(req: LoginReq):
    email = req.email.strip().lower()
    with get_db() as conn:
        user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        if not user or not verify_password(req.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token(user["email"], user["full_name"])
    return {
        "access_token": token,
        "user": {"id": user["id"], "email": user["email"], "full_name": user["full_name"]},
    }

@router.get("/me")
def me(current_user=Depends(get_current_user)):
    return {"user": current_user}
