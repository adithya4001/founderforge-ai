from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db
from app.core.hindsight_service import hindsight_service
from app.routers import auth_router, workspace_router, mentor_router, subagents_router

init_db()

app = FastAPI(
    title=settings.APP_NAME,
    description="Multi-Tenant Startup Agentic Technical Co-Founder & Build Mentor powered by Hindsight Cloud & Groq",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(workspace_router.router)
app.include_router(mentor_router.router)
app.include_router(subagents_router.router)

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "groq_model": settings.GROQ_MODEL,
        "hindsight_cloud_connected": hindsight_service.is_connected(),
    }
