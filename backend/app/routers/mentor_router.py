import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query
from app.database import get_db
from app.models.schemas import (
    CreateSessionReq, BuildMentorReq, CompareModeReq, DoubtCoachReq, ManualMemoryReq
)
from app.core.auth import get_current_user, verify_workspace_role
from app.core.hindsight_service import hindsight_service
from app.agents.build_mentor import run_build_mentor
from app.agents.doubt_coach import run_doubt_coach

router = APIRouter(prefix="/api/mentor", tags=["Adaptive Build Mentor & Doubt Coach"])

def save_message(workspace_id, session_id, channel, sender_email, role, content, time_mode="deep", use_memory=True, recalled=None):
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO messages (id, workspace_id, session_id, channel, sender_email, role, content, time_mode, use_memory, recalled_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                str(uuid.uuid4())[:10],
                workspace_id,
                session_id,
                channel,
                sender_email,
                role,
                content,
                time_mode,
                1 if use_memory else 0,
                json.dumps(recalled or []),
                datetime.now(timezone.utc).isoformat(),
            ),
        )
        conn.commit()

@router.get("/{workspace_id}/sessions")
def list_sessions(workspace_id: str, current_user=Depends(get_current_user)):
    verify_workspace_role(workspace_id, current_user["email"], ["admin", "editor", "viewer"])
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM chat_sessions WHERE workspace_id = ? ORDER BY created_at DESC",
            (workspace_id,),
        ).fetchall()
        sessions = [dict(r) for r in rows]

        # Auto-create a default session if none exists yet
        if not sessions:
            sess_id = f"sess_{str(uuid.uuid4())[:6]}"
            now = datetime.now(timezone.utc).isoformat()
            conn.execute(
                "INSERT INTO chat_sessions (id, workspace_id, title, created_by, created_at) VALUES (?, ?, ?, ?, ?)",
                (sess_id, workspace_id, "Core Product Build", current_user["email"], now),
            )
            conn.commit()
            sessions = [{
                "id": sess_id,
                "workspace_id": workspace_id,
                "title": "Core Product Build",
                "created_by": current_user["email"],
                "created_at": now,
            }]
    return {"sessions": sessions}

@router.post("/sessions")
def create_session(req: CreateSessionReq, current_user=Depends(get_current_user)):
    verify_workspace_role(req.workspace_id, current_user["email"], ["admin", "editor"])
    sess_id = f"sess_{str(uuid.uuid4())[:6]}"
    now = datetime.now(timezone.utc).isoformat()
    title = (req.title or "").strip() or "New Project Chat"
    with get_db() as conn:
        conn.execute(
            "INSERT INTO chat_sessions (id, workspace_id, title, created_by, created_at) VALUES (?, ?, ?, ?, ?)",
            (sess_id, req.workspace_id, title, current_user["email"], now),
        )
        conn.commit()
    return {
        "session": {
            "id": sess_id,
            "workspace_id": req.workspace_id,
            "title": title,
            "created_by": current_user["email"],
            "created_at": now,
        }
    }

@router.delete("/{workspace_id}/sessions/{session_id}")
def delete_session(workspace_id: str, session_id: str, current_user=Depends(get_current_user)):
    verify_workspace_role(workspace_id, current_user["email"], ["admin", "editor"])
    with get_db() as conn:
        conn.execute("DELETE FROM messages WHERE workspace_id = ? AND session_id = ?", (workspace_id, session_id))
        conn.execute("DELETE FROM chat_sessions WHERE workspace_id = ? AND id = ?", (workspace_id, session_id))
        conn.commit()
    return {"message": "Chat session deleted."}

@router.get("/{workspace_id}/history/{channel}")
def get_history(
    workspace_id: str,
    channel: str,
    session_id: str = Query("default"),
    current_user=Depends(get_current_user),
):
    verify_workspace_role(workspace_id, current_user["email"], ["admin", "editor", "viewer"])
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT * FROM messages
            WHERE workspace_id = ? AND session_id = ? AND channel = ?
            ORDER BY created_at ASC LIMIT 60
            """,
            (workspace_id, session_id, channel),
        ).fetchall()
        msgs = []
        for r in rows:
            d = dict(r)
            d["recalled_memories"] = json.loads(d.pop("recalled_json", "[]"))
            d["use_memory"] = bool(d["use_memory"])
            msgs.append(d)
    return {"messages": msgs}

@router.post("/build")
def build_mentor_endpoint(req: BuildMentorReq, current_user=Depends(get_current_user)):
    ws, _ = verify_workspace_role(req.workspace_id, current_user["email"], ["admin", "editor"])
    session_id = req.session_id or "default"

    # Lookup session title & auto-rename generic title from first prompt
    session_title = "Project Chat"
    with get_db() as conn:
        srow = conn.execute(
            "SELECT title FROM chat_sessions WHERE id = ? AND workspace_id = ?",
            (session_id, req.workspace_id),
        ).fetchone()
        if srow:
            session_title = srow["title"]
            if session_title in ("New Project Chat", "Core Product Build"):
                auto_title = req.prompt.strip()[:38] + ("..." if len(req.prompt.strip()) > 38 else "")
                conn.execute("UPDATE chat_sessions SET title = ? WHERE id = ?", (auto_title, session_id))
                conn.commit()
                session_title = auto_title

    save_message(req.workspace_id, session_id, "build", current_user["email"], "user", req.prompt, req.time_mode, req.use_memory)

    result = run_build_mentor(
        ws=ws,
        user_email=current_user["email"],
        prompt=req.prompt,
        time_mode=req.time_mode,
        use_memory=req.use_memory,
        action_type=req.action_type,
        session_id=session_id,
        session_title=session_title,
    )

    save_message(
        req.workspace_id,
        session_id,
        "build",
        "founderforge_ai",
        "assistant",
        result["response"],
        req.time_mode,
        req.use_memory,
        result["recalled_memories"],
    )
    return {**result, "session_title": session_title}

@router.post("/compare")
def compare_stateless_vs_hindsight(req: CompareModeReq, current_user=Depends(get_current_user)):
    ws, _ = verify_workspace_role(req.workspace_id, current_user["email"], ["admin", "editor", "viewer"])
    stateless = run_build_mentor(ws, current_user["email"], req.prompt, req.time_mode, use_memory=False)
    with_memory = run_build_mentor(ws, current_user["email"], req.prompt, req.time_mode, use_memory=True)
    return {
        "prompt": req.prompt,
        "stateless": stateless,
        "hindsight": with_memory,
    }

@router.post("/doubt")
def doubt_coach_endpoint(req: DoubtCoachReq, current_user=Depends(get_current_user)):
    ws, _ = verify_workspace_role(req.workspace_id, current_user["email"], ["admin", "editor", "viewer"])
    session_id = req.session_id or "default"
    save_message(req.workspace_id, session_id, "doubt", current_user["email"], "user", req.doubt)

    result = run_doubt_coach(ws, current_user["email"], req.doubt)
    save_message(
        req.workspace_id,
        session_id,
        "doubt",
        "doubt_coach_ai",
        "assistant",
        result["response"],
        recalled=result["recalled_memories"],
    )
    return result

@router.get("/{workspace_id}/memories")
def list_memories(workspace_id: str, current_user=Depends(get_current_user)):
    ws, _ = verify_workspace_role(workspace_id, current_user["email"], ["admin", "editor", "viewer"])
    return {
        "bank_id": ws["bank_id"],
        "hindsight_cloud_connected": hindsight_service.is_connected(),
        "memories": hindsight_service.list_audit_memories(workspace_id),
    }

@router.post("/memories")
def add_manual_memory(req: ManualMemoryReq, current_user=Depends(get_current_user)):
    ws, _ = verify_workspace_role(req.workspace_id, current_user["email"], ["admin", "editor"])
    res = hindsight_service.retain(
        workspace_id=ws["id"],
        bank_id=ws["bank_id"],
        content=req.content.strip(),
        category=req.category,
        created_by=current_user["email"],
    )
    return {"message": "Memory locked into isolated Hindsight bank.", "result": res}
