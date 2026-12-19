import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.models.schemas import CreateWorkspaceReq, UpdateContextReq, AddMemberReq, UpdateRoleReq
from app.core.auth import get_current_user, verify_workspace_role, hash_password, create_access_token
from app.core.hindsight_service import hindsight_service

router = APIRouter(prefix="/api/workspaces", tags=["Workspaces & IAM"])

def _fetch_members(conn, workspace_id: str):
    rows = conn.execute(
        """
        SELECT user_email, member_name, designation, role, permissions_json, added_by, added_at
        FROM memberships WHERE workspace_id = ?
        """,
        (workspace_id,),
    ).fetchall()
    result = []
    for m in rows:
        d = dict(m)
        d["permissions"] = json.loads(d.pop("permissions_json", '["mentor","doubt","subagents"]') or '[]')
        result.append(d)
    return result

@router.get("")
def list_workspaces(current_user=Depends(get_current_user)):
    email = current_user["email"]
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT w.*, m.role
            FROM workspaces w
            JOIN memberships m ON w.id = m.workspace_id
            WHERE m.user_email = ?
            ORDER BY w.created_at DESC
            """,
            (email,),
        ).fetchall()

        workspaces = []
        for r in rows:
            ws = dict(r)
            ws["members"] = _fetch_members(conn, ws["id"])
            workspaces.append(ws)
    return {"workspaces": workspaces}

@router.post("")
def create_workspace(req: CreateWorkspaceReq, current_user=Depends(get_current_user)):
    ws_id = str(uuid.uuid4())[:8]
    bank_id = f"startup_ws_{ws_id}"
    now = datetime.now(timezone.utc).isoformat()
    email = current_user["email"]
    full_name = current_user.get("full_name", email.split("@")[0])

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO workspaces (id, startup_name, tagline, company_type, mission, vision, company_context, tech_stack, team_skills, bank_id, created_by, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                ws_id, req.startup_name.strip(), req.tagline or "", req.company_type or "B2B SaaS",
                req.mission or "", req.vision or "", req.company_context.strip(),
                req.tech_stack or "", req.team_skills or "", bank_id, email, now,
            ),
        )
        conn.execute(
            """
            INSERT INTO memberships (workspace_id, user_email, member_name, designation, role, permissions_json, added_by, added_at)
            VALUES (?, ?, ?, 'Founder & Admin', 'admin', '["mentor","doubt","subagents","memory","iam"]', ?, ?)
            """,
            (ws_id, email, full_name, email, now),
        )
        conn.commit()

    hindsight_service.retain(
        workspace_id=ws_id,
        bank_id=bank_id,
        content=(
            f"STARTUP FOUNDED: {req.startup_name} ({req.tagline}) | INDUSTRY: {req.company_type}. "
            f"MISSION: {req.mission}. VISION: {req.vision}. "
            f"CONTEXT & CONSTRAINTS: {req.company_context}. "
            f"STACK: {req.tech_stack}. TEAM SKILLS: {req.team_skills}."
        ),
        category="vision",
        created_by=email,
    )

    return {
        "workspace_id": ws_id,
        "bank_id": bank_id,
        "message": f"Workspace '{req.startup_name}' created with isolated Hindsight bank '{bank_id}'.",
    }

@router.put("/{workspace_id}/context")
def update_context(workspace_id: str, req: UpdateContextReq, current_user=Depends(get_current_user)):
    ws, _ = verify_workspace_role(workspace_id, current_user["email"], ["admin"])
    with get_db() as conn:
        conn.execute(
            """
            UPDATE workspaces
            SET company_type = COALESCE(?, company_type),
                mission = COALESCE(?, mission),
                vision = COALESCE(?, vision),
                company_context = ?,
                tech_stack = COALESCE(?, tech_stack),
                team_skills = COALESCE(?, team_skills)
            WHERE id = ?
            """,
            (req.company_type, req.mission, req.vision, req.company_context, req.tech_stack, req.team_skills, workspace_id),
        )
        conn.commit()

    hindsight_service.retain(
        workspace_id=workspace_id,
        bank_id=ws["bank_id"],
        content=(
            f"UPDATED COMPANY ENVIRONMENT by Admin ({current_user['email']}): "
            f"Type={req.company_type} | Mission={req.mission} | Vision={req.vision} | "
            f"Context={req.company_context} | Stack={req.tech_stack} | Skills={req.team_skills}"
        ),
        category="vision",
        created_by=current_user["email"],
    )
    return {"message": "Company Mission, Vision & Context updated and synced to Hindsight Cloud."}

@router.post("/{workspace_id}/members")
def add_member(workspace_id: str, req: AddMemberReq, current_user=Depends(get_current_user)):
    verify_workspace_role(workspace_id, current_user["email"], ["admin"])
    target_email = req.member_email.strip().lower()
    member_name = (req.member_name or "").strip() or target_email.split("@")[0].title()
    designation = (req.designation or "").strip() or "Team Member"
    perms_str = json.dumps(req.permissions)
    now = datetime.now(timezone.utc).isoformat()

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO memberships (workspace_id, user_email, member_name, designation, role, permissions_json, added_by, added_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(workspace_id, user_email) DO UPDATE SET
                member_name = excluded.member_name,
                designation = excluded.designation,
                role = excluded.role,
                permissions_json = excluded.permissions_json
            """,
            (workspace_id, target_email, member_name, designation, req.role, perms_str, current_user["email"], now),
        )
        conn.commit()
        members = _fetch_members(conn, workspace_id)

    return {"message": f"Added {member_name} ({designation}) as {req.role.upper()}.", "members": members}

@router.patch("/{workspace_id}/members/{member_email}")
def update_member_role(workspace_id: str, member_email: str, req: UpdateRoleReq, current_user=Depends(get_current_user)):
    verify_workspace_role(workspace_id, current_user["email"], ["admin"])
    with get_db() as conn:
        conn.execute(
            "UPDATE memberships SET role = ? WHERE workspace_id = ? AND user_email = ?",
            (req.role, workspace_id, member_email.lower()),
        )
        conn.commit()
    return {"message": f"Updated {member_email} to {req.role.upper()}."}

@router.delete("/{workspace_id}/members/{member_email}")
def remove_member(workspace_id: str, member_email: str, current_user=Depends(get_current_user)):
    verify_workspace_role(workspace_id, current_user["email"], ["admin"])
    if member_email.lower() == current_user["email"].lower():
        raise HTTPException(status_code=400, detail="Admin cannot remove themselves.")
    with get_db() as conn:
        conn.execute(
            "DELETE FROM memberships WHERE workspace_id = ? AND user_email = ?",
            (workspace_id, member_email.lower()),
        )
        conn.commit()
    return {"message": f"Revoked workspace access for {member_email}."}

@router.post("/demo/seed")
def seed_demo_workspace(persona: str = "admin"):
    now = datetime.now(timezone.utc).isoformat()
    demo_users = [
        ("founder@finpulse.ai", "Aarav Rao", "Founder & CEO", "demo1234", "admin", '["mentor","doubt","subagents","memory","iam"]'),
        ("dev@finpulse.ai", "Meera Nair", "Founding Engineer", "demo1234", "editor", '["mentor","doubt","subagents","memory"]'),
        ("advisor@finpulse.ai", "Vikram Shah", "VC Advisor", "demo1234", "viewer", '["doubt","subagents"]'),
    ]

    with get_db() as conn:
        for email, name, _, pw, _, _ in demo_users:
            existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
            if not existing:
                conn.execute(
                    "INSERT INTO users (id, email, full_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
                    (str(uuid.uuid4())[:10], email, name, hash_password(pw), now),
                )

        ws_id = "demo_fp01"
        bank_id = "startup_ws_demo_fp01"
        existing_ws = conn.execute("SELECT id FROM workspaces WHERE id = ?", (ws_id,)).fetchone()

        if not existing_ws:
            conn.execute(
                """
                INSERT INTO workspaces (id, startup_name, tagline, company_type, mission, vision, company_context, tech_stack, team_skills, bank_id, created_by, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    ws_id,
                    "FinPulse AI",
                    "Real-Time UPI & Invoice Reconciliation for Indian SMBs",
                    "FinTech",
                    "Eliminate manual GST & UPI reconciliation errors for Indian D2C SMBs with zero-trust automation.",
                    "Become the autonomous financial operating system for 1 million+ Indian SMBs by 2030.",
                    (
                        "Building an automated cash-flow reconciliation & GST mismatch alert engine for 50,000+ Indian D2C SMBs. "
                        "Strict Founder Constraint: Must NEVER store raw bank passwords (only read-only Account Aggregator & Razorpay webhooks), "
                        "must support idempotent webhook retries, and must keep cloud infra under $150/month during Seed stage."
                    ),
                    "FastAPI, PostgreSQL, Redis, React, Razorpay Webhooks, Docker",
                    "Founder (Aarav): Strong finance domain, intermediate Python. Engineer (Meera): Strong React & FastAPI, beginner in distributed queues & webhook security.",
                    bank_id,
                    "founder@finpulse.ai",
                    now,
                ),
            )
            for email, name, desig, _, role, perms in demo_users:
                conn.execute(
                    """
                    INSERT OR REPLACE INTO memberships (workspace_id, user_email, member_name, designation, role, permissions_json, added_by, added_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (ws_id, email, name, desig, role, perms, "founder@finpulse.ai", now),
                )
            conn.commit()

            seed_memories = [
                ("vision", "FinPulse AI (FinTech) Mission: Eliminate manual GST & UPI reconciliation errors for Indian SMBs. Vision: Autonomous financial OS for 1M+ SMBs."),
                ("constraint", "SECURITY CONSTRAINT: Never store bank credentials. Use HMAC-SHA256 signature verification on all Razorpay webhooks and idempotency keys in Redis."),
                ("skill", "TEAM SKILL PROFILE: Founding Engineer Meera knows React & FastAPI well, but needs step-by-step explanations on Redis idempotency locks and HMAC verification."),
                ("decision", "ARCHITECTURE DECISION (Week 1): Chose FastAPI + PostgreSQL + Redis over Kafka to stay under the $150/month seed-stage budget."),
            ]
            for cat, mem in seed_memories:
                hindsight_service.retain(ws_id, bank_id, mem, category=cat, created_by="founder@finpulse.ai")
        else:
            conn.commit()

    persona_map = {
        "admin": ("founder@finpulse.ai", "Aarav Rao"),
        "editor": ("dev@finpulse.ai", "Meera Nair"),
        "viewer": ("advisor@finpulse.ai", "Vikram Shah"),
    }
    chosen_email, chosen_name = persona_map.get(persona, persona_map["admin"])
    token = create_access_token(chosen_email, chosen_name)

    return {
        "access_token": token,
        "user": {"email": chosen_email, "full_name": chosen_name},
        "workspace_id": ws_id,
        "bank_id": bank_id,
        "role": persona if persona in persona_map else "admin",
    }
