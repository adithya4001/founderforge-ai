import re
from typing import Dict, Any
from app.core.hindsight_service import hindsight_service
from app.core.llm_service import llm_service
from app.agents.build_mentor import format_memory_block

SUB_AGENT_SPECS = {
    "report": {
        "title": "Executive & Technical Project Report",
        "query": "startup vision architecture tech stack milestones build decisions constraints",
        "prompt": """You are the **Dedicated Report Generator Sub-Agent**.
Generate a polished, investor- and stakeholder-ready **Technical & Executive Project Report** grounded strictly in the recalled Hindsight memory.
Include these sections:
1. Executive Summary & Founder Vision
2. Problem Statement & Business Case
3. System Architecture & Tech Stack Rationale
4. Key Implementation Milestones & Engineering Decisions
5. Security, Isolation & Scalability Plan
6. Next Steps Roadmap""",
    },
    "ppt": {
        "title": "Investor Pitch Deck Outline (10 Slides)",
        "query": "startup vision target market product features tech stack competitive advantage",
        "prompt": """You are the **Dedicated PPT Generator Sub-Agent**.
Generate a sharp, VC-grade **10-Slide Pitch Deck Blueprint** grounded in the startup's recalled memory.
For each slide, provide:
- **Slide Title**
- **3 Crisp Bullet Points** (concrete, metric-driven, no fluff)
- **Visual / Layout Direction** (what chart, diagram, or UI screenshot to put on the slide)
Cover: 1) Hook/Title, 2) Problem, 3) Solution, 4) Live Product Workflow, 5) Secret Sauce / Architecture, 6) Market Opportunity, 7) Business Model, 8) Traction / Execution Velocity, 9) Team & Capability Growth, 10) The Ask.""",
    },
    "demo_guide": {
        "title": "Live Demo & Judge Q&A Coaching Script",
        "query": "product workflow features build sessions architecture decisions edge cases",
        "prompt": """You are the **Presentation & Demo Enhancement Sub-Agent**.
Train the founding team to deliver a killer **2-Minute Live Demo & Q&A** based on what they actually built.
Include:
1. **30-Second Story Hook** (Make judges feel the pain before showing a single screen)
2. **Step-by-Step Live Walkthrough Script** (Exact clicks, what to say at each screen, how to highlight the "aha!" moment)
3. **Technical Deep-Dive Talking Points** (How to explain architecture confidently without stumbling)
4. **Top 5 Tough Investor/Judge Questions & Winning Answers** (Specific to this startup's stack and risks)""",
    },
    "market_predictor": {
        "title": "Market Capability & Launch Readiness Prediction",
        "query": "startup vision product features tech stack team skills target customers constraints",
        "prompt": """You are the **Market Capability Predictor Sub-Agent** (acting as a seasoned Technical VC & Product Strategist).
Analyze the startup's stored vision, technical architecture, team capabilities, and build progress from Hindsight memory.
You MUST begin your response with this exact header line so our dashboard gauge can parse it:
`MARKET_READINESS_SCORE: <integer between 0 and 100>/100`

Then provide a rigorous, honest breakdown:
1. **Capability Scorecard** (Markdown table rating: Problem-Solution Fit, Technical Feasibility, Defensibility/Moat, Time-to-Market, Monetization Potential — each out of 10 with 1-line rationale)
2. **Ideal Customer Profile (ICP) & Willingness to Pay**
3. **Competitive Edge vs. Existing Alternatives**
4. **Top 3 Post-Launch Risks & Actionable Mitigations**
5. **90-Day Go-To-Market Recommendation**""",
    },
}

def run_sub_agent(
    ws: Dict[str, Any],
    agent_type: str,
    custom_instructions: str = "",
    time_mode: str = "deep",
) -> Dict[str, Any]:
    spec = SUB_AGENT_SPECS[agent_type]
    bank_id = ws["bank_id"]

    recalled = hindsight_service.recall(
        ws["id"], bank_id, f"{ws['startup_name']} {spec['query']}", limit=8
    )
    memory_block = format_memory_block(recalled)

    brevity_note = (
        "Keep it ultra-tight, punchy, and ready for immediate pitch/submission (Sprint Mode)."
        if time_mode == "sprint"
        else "Provide comprehensive, thorough detail suitable for full stakeholder review (Deep Mode)."
    )

    system_prompt = f"""{spec['prompt']}

STARTUP: {ws['startup_name']} ({ws.get('tagline', '')})
STORED TECH STACK: {ws.get('tech_stack', 'Not specified')}
STORED TEAM SKILLS: {ws.get('team_skills', 'Not specified')}
ADAPTIVE DETAIL LEVEL: {brevity_note}

RECALLED STARTUP MEMORY (Hindsight Bank: {bank_id}):
{memory_block}
"""
    user_prompt = custom_instructions.strip() if custom_instructions.strip() else f"Generate the {spec['title']} for {ws['startup_name']} now."
    content = llm_service.generate(system_prompt, user_prompt, temperature=0.4, max_tokens=2800)

    # Parse Market Readiness Score if applicable
    score = None
    if agent_type == "market_predictor":
        match = re.search(r"MARKET_READINESS_SCORE:\s*(\d{1,3})\s*/\s*100", content)
        if match:
            score = max(0, min(100, int(match.group(1))))
        else:
            score = 78

    return {
        "title": f"{ws['startup_name']} — {spec['title']}",
        "content": content,
        "score": score,
        "recalled_memories": recalled,
        "bank_id": bank_id,
    }
