from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

from ..models.chat import ChatMessage, ChatRequest, ChatResponse
from ..services.lm_studio import LMStudioClient

router = APIRouter(tags=["chat"])
lm_studio_client = LMStudioClient()


@router.get("/status")
async def status() -> dict[str, bool]:
    lm_studio_connected = await lm_studio_client.is_available()
    return {
        "server_running": True,
        "lm_studio_connected": lm_studio_connected,
    }


@router.post("/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest) -> ChatResponse:
    try:
        messages = list(payload.messages)

        if payload.system_prompt and not any(message.role == "system" for message in messages):
            messages.insert(0, ChatMessage(role="system", content=payload.system_prompt))

        completion = await lm_studio_client.create_chat_completion(
            messages=messages,
            model=payload.model,
            temperature=payload.temperature,
        )

        return ChatResponse(success=True, message=completion["message"], model=completion["model"])
    except HTTPException as exc:
        return JSONResponse(
            status_code=exc.status_code,
            content=ChatResponse(success=False, error=str(exc.detail)).model_dump(),
        )
    except Exception:
        return JSONResponse(
            status_code=500,
            content=ChatResponse(success=False, error="Unexpected server error").model_dump(),
        )
