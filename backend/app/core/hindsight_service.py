import uuid
from datetime import datetime, timezone
from typing import List, Dict, Any
from app.config import settings
from app.database import get_db

try:
    from hindsight_client import Hindsight
except ImportError:
    Hindsight = None

class HindsightService:
    """
    Isolated Multi-Tenant Memory Layer powered by Vectorize Hindsight Cloud.
    Every startup workspace maps to a strictly isolated `bank_id`.
    """

    def __init__(self):
        self.client = None
        if Hindsight and settings.HINDSIGHT_API_KEY and "your_hindsight" not in settings.HINDSIGHT_API_KEY:
            try:
                self.client = Hindsight(
                    base_url=settings.HINDSIGHT_BASE_URL,
                    api_key=settings.HINDSIGHT_API_KEY,
                )
            except Exception as e:
                print(f"[Hindsight] Init warning: {e}")

    def is_connected(self) -> bool:
        return self.client is not None

    def retain(
        self,
        workspace_id: str,
        bank_id: str,
        content: str,
        category: str = "interaction",
        created_by: str = "system",
    ) -> Dict[str, Any]:
        synced = False
        error_msg = None

        if self.client:
            try:
                self.client.retain(bank_id=bank_id, content=content)
                synced = True
            except Exception as e:
                error_msg = str(e)
                print(f"[Hindsight Retain Error] bank={bank_id}: {e}")

        mem_id = str(uuid.uuid4())[:10]
        now = datetime.now(timezone.utc).isoformat()
        with get_db() as conn:
            conn.execute(
                """
                INSERT INTO memory_audit (id, workspace_id, bank_id, category, content, synced_to_cloud, created_by, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (mem_id, workspace_id, bank_id, category, content, 1 if synced else 0, created_by, now),
            )
            conn.commit()

        return {
            "id": mem_id,
            "bank_id": bank_id,
            "synced_to_cloud": synced,
            "error": error_msg,
        }

    def recall(self, workspace_id: str, bank_id: str, query: str, limit: int = 6) -> List[Dict[str, Any]]:
        results: List[Dict[str, Any]] = []

        if self.client:
            try:
                res = self.client.recall(bank_id=bank_id, query=query)
                raw_items = getattr(res, "results", None)
                if raw_items is None and isinstance(res, dict):
                    raw_items = res.get("results", [])
                if raw_items is None and isinstance(res, list):
                    raw_items = res

                for item in (raw_items or [])[:limit]:
                    text = (
                        getattr(item, "text", None)
                        or getattr(item, "content", None)
                        or (item.get("text") if isinstance(item, dict) else None)
                        or (item.get("content") if isinstance(item, dict) else None)
                        or str(item)
                    )
                    score = getattr(item, "score", None) or (item.get("score") if isinstance(item, dict) else None)
                    results.append({
                        "text": text,
                        "source": "hindsight_cloud",
                        "score": round(float(score), 3) if score is not None else None,
                    })
            except Exception as e:
                print(f"[Hindsight Recall Error] bank={bank_id}: {e}")

        # If cloud returned empty (e.g., brand-new memory still indexing or offline test),
        # supplement with local tenant-isolated audit log so demo never breaks.
        if not results:
            with get_db() as conn:
                rows = conn.execute(
                    """
                    SELECT content, category, created_at FROM memory_audit
                    WHERE workspace_id = ? AND bank_id = ?
                    ORDER BY created_at DESC LIMIT ?
                    """,
                    (workspace_id, bank_id, limit),
                ).fetchall()
                for r in rows:
                    results.append({
                        "text": f"[{r['category'].upper()}] {r['content']}",
                        "source": "local_bank_cache",
                        "score": None,
                    })

        return results

    def list_audit_memories(self, workspace_id: str) -> List[Dict[str, Any]]:
        with get_db() as conn:
            rows = conn.execute(
                """
                SELECT id, bank_id, category, content, synced_to_cloud, created_by, created_at
                FROM memory_audit
                WHERE workspace_id = ?
                ORDER BY created_at DESC LIMIT 50
                """,
                (workspace_id,),
            ).fetchall()
            return [dict(r) for r in rows]

hindsight_service = HindsightService()
