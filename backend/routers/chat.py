from __future__ import annotations

import json

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from models import ChatRequest
from routers.auth import get_current_user
from services.llm import stream_chat

router = APIRouter()


@router.post("/chat")
async def chat(req: ChatRequest, user: dict = Depends(get_current_user)):
    async def event_stream():
        async for chunk in stream_chat(req.message, req.context):
            payload = json.dumps({"text": chunk})
            yield f"data: {payload}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
