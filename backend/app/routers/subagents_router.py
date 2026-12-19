import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from app.database import get_db
from app.models.schemas import SubAgentReq
from app.core.auth import get_current_user, verify_workspace_role
from app.agents.sub_agents import run_sub_agent

router = APIRouter(prefix="/api/subagents", tags=["Post-Build Sub-Agents"])

@router.post("/run")
def execute_sub_agent(req: SubAgentReq, current_user=Depends(get_current_user)):
    ws, _ = verify_workspace_role(req.workspace_id, current_user["email"], ["admin", "editor", "viewer"])
    result = run_sub_agent(
        ws=ws,
        agent_type=req.agent_type,
        custom_instructions=req.custom_instructions or "",
        time_mode=req.time_mode,
    )

    artifact_id = str(uuid.uuid4())[:10]
    now = datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO artifacts (id, workspace_id, agent_type, title, content, score, recalled_json, created_by, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                artifact_id,
                req.workspace_id,
                req.agent_type,
                result["title"],
                result["content"],
                result["score"],
                json.dumps(result["recalled_memories"]),
                current_user["email"],
                now,
            ),
        )
        conn.commit()

    return {"id": artifact_id, **result, "created_at": now}

@router.get("/{workspace_id}/artifacts")
def list_artifacts(workspace_id: str, current_user=Depends(get_current_user)):
    verify_workspace_role(workspace_id, current_user["email"], ["admin", "editor", "viewer"])
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM artifacts WHERE workspace_id = ? ORDER BY created_at DESC LIMIT 30",
            (workspace_id,),
        ).fetchall()
        items = []
        for r in rows:
            d = dict(r)
            d["recalled_memories"] = json.loads(d.pop("recalled_json", "[]"))
            items.append(d)
    return {"artifacts": items}
