"""Private SHARBIS API. Runs on the PC and is exposed only through a private Tailscale network."""
from __future__ import annotations

import os
import secrets
from typing import Literal

import httpx
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field

API_TOKEN = os.environ.get("SHARBIS_API_TOKEN", "")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3.2")
MAX_MESSAGES = 20
MAX_TOTAL_CHARS = 12000

if len(API_TOKEN) < 32:
    raise RuntimeError("SHARBIS_API_TOKEN must be set to a random secret of at least 32 characters.")

app = FastAPI(title="SHARBIS Private API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://eliasmartinezcultural-glitch.github.io",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)
bearer = HTTPBearer(auto_error=False)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"] 
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=MAX_MESSAGES)


def require_token(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)) -> None:
    if credentials is None or not secrets.compare_digest(credentials.credentials, API_TOKEN):
        raise HTTPException(status_code=401, detail="No autorizado")


@app.get("/health")
async def health(_: None = Depends(require_token)):
    """Authenticated diagnostic; does not expose secrets or local paths."""
    return {"ok": True, "service": "SHARBIS", "model": OLLAMA_MODEL}


@app.post("/chat")
async def chat(payload: ChatRequest, _: None = Depends(require_token)):
    total = sum(len(message.content) for message in payload.messages)
    if total > MAX_TOTAL_CHARS:
        raise HTTPException(status_code=413, detail="La conversación supera el límite permitido.")

    messages = [
        {
            "role": "system",
            "content": (
                "Sos SHARBIS, un asistente personal en español rioplatense. "
                "Sos claro, honesto y práctico. No afirmes haber realizado acciones "
                "que no ejecutaste. Pedí confirmación antes de acciones externas, "
                "irreversibles o que compartan información."
            ),
        }
    ]
    messages.extend(message.model_dump() for message in payload.messages)

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(90.0)) as client:
            response = await client.post(
                f"{OLLAMA_URL.rstrip('/')}/api/chat",
                json={"model": OLLAMA_MODEL, "messages": messages, "stream": False},
            )
            response.raise_for_status()
            data = response.json()
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail="Ollama no está disponible en la PC.")
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="El modelo tardó demasiado en responder.")
    except (httpx.HTTPError, ValueError):
        raise HTTPException(status_code=502, detail="No se pudo completar la consulta al modelo.")

    answer = data.get("message", {}).get("content", "").strip()
    if not answer:
        raise HTTPException(status_code=502, detail="El modelo devolvió una respuesta vacía.")
    return {"reply": answer, "model": OLLAMA_MODEL}
