import sqlite3
from contextlib import contextmanager
from app.config import settings

def init_db():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS workspaces (
                id TEXT PRIMARY KEY,
                startup_name TEXT NOT NULL,
                tagline TEXT DEFAULT '',
                company_type TEXT DEFAULT 'B2B SaaS',
                mission TEXT DEFAULT '',
                vision TEXT DEFAULT '',
                company_context TEXT NOT NULL,
                tech_stack TEXT DEFAULT '',
                team_skills TEXT DEFAULT '',
                bank_id TEXT UNIQUE NOT NULL,
                created_by TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS memberships (
                workspace_id TEXT NOT NULL,
                user_email TEXT NOT NULL,
                member_name TEXT DEFAULT '',
                designation TEXT DEFAULT 'Team Member',
                role TEXT NOT NULL CHECK(role IN ('admin', 'editor', 'viewer')),
                permissions_json TEXT DEFAULT '["mentor","doubt","subagents"]',
                added_by TEXT NOT NULL,
                added_at TEXT NOT NULL,
                PRIMARY KEY (workspace_id, user_email),
                FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS chat_sessions (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL,
                title TEXT NOT NULL,
                created_by TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL,
                session_id TEXT NOT NULL DEFAULT 'default',
                channel TEXT NOT NULL CHECK(channel IN ('build', 'doubt')),
                sender_email TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
                content TEXT NOT NULL,
                time_mode TEXT DEFAULT 'deep',
                use_memory INTEGER DEFAULT 1,
                recalled_json TEXT DEFAULT '[]',
                created_at TEXT NOT NULL
            )
        """)
        # Safe migration if upgrading existing DB
        cols = [r[1] for r in cursor.execute("PRAGMA table_info(messages)").fetchall()]
        if "session_id" not in cols:
            cursor.execute("ALTER TABLE messages ADD COLUMN session_id TEXT NOT NULL DEFAULT 'default'")

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS memory_audit (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL,
                bank_id TEXT NOT NULL,
                category TEXT NOT NULL,
                content TEXT NOT NULL,
                synced_to_cloud INTEGER DEFAULT 1,
                created_by TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS artifacts (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL,
                agent_type TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                score INTEGER,
                recalled_json TEXT DEFAULT '[]',
                created_by TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        conn.commit()

@contextmanager
def get_db():
    conn = sqlite3.connect(settings.DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()
