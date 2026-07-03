from typing import Any
import os
import httpx
from fastapi import APIRouter, HTTPException

router = APIRouter()

# URL of the local Gemma LLM service. Configure via env var GEMMA_URL.
GEMMA_URL = os.environ.get("GEMMA_URL", "http://localhost:8080/v1/generate")


@router.post("/tutor")
async def tutor_generate(payload: dict[str, Any]) -> dict[str, str]:
    """Proxy a tutor message to a local Gemma LLM service and return the reply.

    Expected payload: { "message": "...", "language": "English", "lessonTitle": "..." }
    """
    message = payload.get("message", "")
    language = payload.get("language", "English")
    lesson = payload.get("lessonTitle", "")

    if not message:
        raise HTTPException(status_code=400, detail="message is required")

    prompt = f"You are Gemma, an educational tutor. Language: {language}. Lesson context: {lesson}. Student question: {message}\nAnswer concisely and helpfully."

    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            resp = await client.post(GEMMA_URL, json={"prompt": prompt})
        except Exception as exc:  # network errors, timeouts
            raise HTTPException(status_code=502, detail=f"Gemma service unreachable: {exc}")

    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail="Gemma service returned an error")

    data = resp.json()

    # Assume Gemma returns {"text": "..."} or {"reply": "..."}
    reply = data.get("text") or data.get("reply") or data.get("output")
    if not reply:
        # Attempt to extract first string from any fields
        for v in data.values():
            if isinstance(v, str) and v.strip():
                reply = v
                break

    if not reply:
        raise HTTPException(status_code=502, detail="Gemma returned no usable reply")

    return {"reply": reply}
