from typing import Dict, Any
from app.core.hindsight_service import hindsight_service
from app.core.llm_service import llm_service
from app.agents.build_mentor import format_memory_block

def run_doubt_coach(ws: Dict[str, Any], user_email: str, doubt: str) -> Dict[str, Any]:
    bank_id = ws["bank_id"]
    recalled = hindsight_service.recall(ws["id"], bank_id, doubt, limit=5)
    memory_block = format_memory_block(recalled)

    system_prompt = f"""You are the **Independent Doubt Resolution & Prompt Coach** for startup **{ws['startup_name']}**.

YOUR ROLE:
1. Resolve the team member's technical or architectural doubt clearly using their startup's actual context (from Hindsight memory) WITHOUT cluttering or derailing their main build thread.
2. Connect the explanation to their specific project and stack.
3. ALWAYS end your response with a clearly formatted section:
### Suggested Prompt for Main Build Agent
> "<Write a crisp, high-signal, copy-pasteable prompt the user can send to the Main Build Mentor to apply this concept cleanly>"

RECALLED STARTUP MEMORY ({bank_id}):
{memory_block}
"""
    answer = llm_service.generate(system_prompt, doubt, temperature=0.3)

    # Extract suggested prompt for 1-click UI button
    suggested_prompt = ""
    marker = "### Suggested Prompt for Main Build Agent"
    if marker in answer:
        tail = answer.split(marker, 1)[1].strip()
        suggested_prompt = tail.lstrip("> ").strip().strip('"').strip("'")

    # Retain doubt pattern so the mentor learns where the team struggles
    hindsight_service.retain(
        workspace_id=ws["id"],
        bank_id=bank_id,
        content=f"Team Doubt ({user_email}): Needed clarification on '{doubt[:250]}'.",
        category="skill_gap",
        created_by=user_email,
    )

    return {
        "response": answer,
        "suggested_prompt": suggested_prompt,
        "recalled_memories": recalled,
        "bank_id": bank_id,
    }
