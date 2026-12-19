from typing import Dict, Any, List
from app.database import get_db
from app.core.hindsight_service import hindsight_service
from app.core.llm_service import llm_service

def format_memory_block(memories: List[Dict[str, Any]]) -> str:
    if not memories:
        return "NO MEMORY AVAILABLE (Stateless Mode)."
    return "\n".join(f"{idx}. {m['text'][:450]}" for idx, m in enumerate(memories, 1))

def get_recent_chat_history(
    workspace_id: str, session_id: str = "default", channel: str = "build", limit: int = 4
) -> List[Dict[str, str]]:
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT role, content FROM messages
            WHERE workspace_id = ? AND session_id = ? AND channel = ?
            ORDER BY created_at DESC LIMIT ?
            """,
            (workspace_id, session_id, channel, limit + 1),
        ).fetchall()
    ordered = list(reversed([
        {"role": r["role"], "content": r["content"][:600]} for r in rows
    ]))
    if ordered and ordered[-1]["role"] == "user":
        ordered = ordered[:-1]
    return ordered[-limit:]

def run_build_mentor(
    ws: Dict[str, Any],
    user_email: str,
    prompt: str,
    time_mode: str = "deep",
    use_memory: bool = True,
    action_type: str = "guide",
    session_id: str = "default",
    session_title: str = "General Project",
) -> Dict[str, Any]:
    bank_id = ws["bank_id"]
    recalled = hindsight_service.recall(ws["id"], bank_id, prompt, limit=4) if use_memory else []
    memory_block = format_memory_block(recalled)
    history = get_recent_chat_history(ws["id"], session_id, "build", limit=4) if use_memory else []

    if time_mode == "sprint":
        mode_rules = "TIME MODE: 48-HOUR MVP SPRINT. Be crisp, direct, and shipping-focused."
    else:
        mode_rules = (
            "TIME MODE: 4-WEEK DEEP BUILD & UPSKILL. Teach core concepts clearly, "
            "explain code cleanly, and optionally add a quick 2-question skill check."
        )

    if use_memory:
        system_prompt = f"""You are **FounderForge AI**, a warm, sharp, ChatGPT-like Agentic Technical Co-Founder for startup **{ws['startup_name']}**.
ACTIVE PROJECT THREAD: {session_title}

COMPANY ENVIRONMENT:
- Industry / Type: {ws.get('company_type') or 'Tech Startup'}
- Mission: {ws.get('mission') or 'Not specified'}
- Vision: {ws.get('vision') or 'Not specified'}

CONVERSATION STYLE:
- Respond naturally to ANY user message—casual greetings, brainstorming, or coding questions.
- Weave in the startup's Hindsight memory, mission, vision, and constraints when relevant.
- Never silently override the founder's vision—propose trade-offs and ask for approval.

{mode_rules}
ACTIVE FOCUS: {action_type}

RECALLED STARTUP MEMORY (Isolated Hindsight Bank: {bank_id}):
{memory_block}
"""
    else:
        system_prompt = "You are a generic stateless AI assistant with no memory of the user's startup or past conversations. Reply naturally."

    response = llm_service.generate(system_prompt, prompt, history=history, max_tokens=1500)

    if use_memory and len(prompt.strip()) > 15:
        hindsight_service.retain(
            workspace_id=ws["id"],
            bank_id=bank_id,
            content=f"Project '{session_title}' ({user_email} | {time_mode}): Asked '{prompt[:200]}' -> Guided: {response[:380]}",
            category="build_session",
            created_by=user_email,
        )

    return {
        "response": response,
        "recalled_memories": recalled,
        "use_memory": use_memory,
        "time_mode": time_mode,
        "bank_id": bank_id,
        "session_id": session_id,
    }
