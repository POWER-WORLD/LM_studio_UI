import os

import httpx
from fastapi import HTTPException

from ..models.chat import ChatMessage


class LMStudioClient:
    def __init__(self) -> None:
        self.base_url = os.getenv("LM_STUDIO_URL", "http://localhost:1234/v1/chat/completions")
        self.default_model = os.getenv("LM_STUDIO_MODEL", "local-model")
        self.timeout = float(os.getenv("LM_STUDIO_TIMEOUT_SECONDS", "45"))

    def _models_url(self) -> str:
        base = self.base_url.rstrip("/")

        if "/chat/completions" in base:
            base = base.rsplit("/chat/completions", 1)[0]

        if base.endswith("/models"):
            return base

        return f"{base}/models"

    async def is_available(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=min(self.timeout, 5.0)) as client:
                response = await client.get(self._models_url())
                response.raise_for_status()
                data = response.json()

            return isinstance(data, dict) and isinstance(data.get("data"), list)
        except Exception:
            return False

    async def create_chat_completion(
        self,
        messages: list[ChatMessage],
        model: str | None,
        temperature: float,
    ) -> dict[str, str | None]:
        payload = {
            "model": model or self.default_model,
            "messages": [message.model_dump() for message in messages],
            "temperature": temperature,
            "stream": False,
        }

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(self.base_url, json=payload)
                response.raise_for_status()
        except httpx.TimeoutException as exc:
            raise HTTPException(status_code=504, detail="LM Studio request timed out") from exc
        except httpx.HTTPStatusError as exc:
            body_preview = exc.response.text[:400]
            raise HTTPException(
                status_code=502,
                detail=f"LM Studio error: {body_preview}",
            ) from exc
        except httpx.RequestError as exc:
            raise HTTPException(status_code=503, detail="LM Studio is unavailable") from exc

        data = response.json()

        try:
            message = data["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise HTTPException(status_code=502, detail="Invalid response shape from LM Studio") from exc

        return {"message": message, "model": data.get("model")}
