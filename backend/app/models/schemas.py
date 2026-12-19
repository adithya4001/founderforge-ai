from pydantic import BaseModel
from typing import Optional, List, Literal

# --- Auth ---
class RegisterReq(BaseModel):
    email: str
    full_name: str
    password: str

class LoginReq(BaseModel):
    email: str
    password: str

# --- Workspaces & IAM ---
class CreateWorkspaceReq(BaseModel):
    startup_name: str
    tagline: Optional[str] = ""
    company_type: Optional[str] = "B2B SaaS"
    mission: Optional[str] = ""
    vision: Optional[str] = ""
    company_context: str
    tech_stack: Optional[str] = ""
    team_skills: Optional[str] = ""

class UpdateContextReq(BaseModel):
    company_type: Optional[str] = None
    mission: Optional[str] = None
    vision: Optional[str] = None
    company_context: str
    tech_stack: Optional[str] = None
    team_skills: Optional[str] = None

class AddMemberReq(BaseModel):
    member_email: str
    member_name: Optional[str] = ""
    designation: Optional[str] = "Team Member"
    role: Literal["admin", "editor", "viewer"]
    permissions: List[str] = ["mentor", "doubt", "subagents"]

class UpdateRoleReq(BaseModel):
    role: Literal["admin", "editor", "viewer"]

# --- Chat Sessions & Build Mentor ---
class CreateSessionReq(BaseModel):
    workspace_id: str
    title: Optional[str] = "New Project Chat"

class BuildMentorReq(BaseModel):
    workspace_id: str
    session_id: Optional[str] = "default"
    prompt: str
    time_mode: Literal["sprint", "deep"] = "deep"
    use_memory: bool = True
    action_type: Literal["guide", "code_explain", "modify_vision", "skill_check"] = "guide"

class CompareModeReq(BaseModel):
    workspace_id: str
    prompt: str
    time_mode: Literal["sprint", "deep"] = "sprint"

class DoubtCoachReq(BaseModel):
    workspace_id: str
    session_id: Optional[str] = "default"
    doubt: str

class ManualMemoryReq(BaseModel):
    workspace_id: str
    category: Literal["vision", "decision", "constraint", "milestone", "skill"] = "decision"
    content: str

# --- Sub-Agents ---
class SubAgentReq(BaseModel):
    workspace_id: str
    agent_type: Literal["report", "ppt", "demo_guide", "market_predictor"]
    custom_instructions: Optional[str] = ""
    time_mode: Literal["sprint", "deep"] = "deep"
