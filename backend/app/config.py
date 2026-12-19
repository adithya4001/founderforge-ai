import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    APP_NAME: str = "FounderForge AI"
    HINDSIGHT_API_KEY: str = os.getenv("HINDSIGHT_API_KEY", "")
    HINDSIGHT_BASE_URL: str = os.getenv("HINDSIGHT_BASE_URL", "https://api.hindsight.vectorize.io")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "founderforge_hackathon_secret_2026")
    DB_PATH: str = os.getenv("DB_PATH", "founderforge.db")

settings = Settings()
