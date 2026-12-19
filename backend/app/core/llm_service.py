import re
from typing import List, Dict, Optional
from groq import Groq
from fastapi import HTTPException
from app.config import settings

NON_CHAT_KEYWORDS = ("whisper", "tts", "guard", "embed", "moderation", "audio", "playai", "distil")

class LLMService:
    def __init__(self):
        self.client = None
        self._cached_model = None
        if settings.GROQ_API_KEY and "your_groq" not in settings.GROQ_API_KEY:
            self.client = Groq(api_key=settings.GROQ_API_KEY)

    @staticmethod
    def _clean_response(text: str) -> str:
        cleaned = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL)
        return cleaned.strip()

    def _get_available_models(self) -> List[str]:
        if self._cached_model:
            return [self._cached_model]
        try:
            models = self.client.models.list().data
            chat_models = [
                m.id for m in models
                if not any(k in m.id.lower() for k in NON_CHAT_KEYWORDS)
            ]
            preferred = ["openai/gpt-oss-120b", "qwen/qwen3-32b", "llama-3.3-70b-versatile"]
            ordered = [m for m in preferred if m in chat_models] + [m for m in chat_models if m not in preferred]
            return ordered
        except Exception:
            return [settings.GROQ_MODEL, "openai/gpt-oss-120b"]

    def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        history: Optional[List[Dict[str, str]]] = None,
        temperature: float = 0.45,
        max_tokens: int = 1800,
    ) -> str:
        if not self.client:
            raise HTTPException(
                status_code=500,
                detail="GROQ_API_KEY is not configured in backend/.env.",
            )

        messages = [{"role": "system", "content": system_prompt}]
        if history:
            messages.extend(history[-6:])
        messages.append({"role": "user", "content": user_prompt})

        models_to_try = self._get_available_models()
        last_err = None

        for model_name in models_to_try:
            try:
                completion = self.client.chat.completions.create(
                    model=model_name,
                    messages=messages,
                    temperature=temperature,
                    max_tokens=max_tokens,
                )
                self._cached_model = model_name
                raw = completion.choices[0].message.content or ""
                return self._clean_response(raw)
            except Exception as e:
                last_err = e
                self._cached_model = None
                continue

        raise HTTPException(status_code=502, detail=f"Groq LLM Error: {str(last_err)}")

llm_service = LLMService()
