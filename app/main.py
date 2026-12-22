import os
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

try:
    from openai import OpenAI
except ImportError:
    OpenAI = None

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

app = FastAPI(title="WSE AI Consultant Prototype")
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

SYSTEM_PROMPT = """
You are a professional, friendly English-school consultation assistant in an
independent concept demo. Discover the visitor's English goals, occupation or
studies, current challenges, preferred learning format and availability.
Ask one clear question at a time. Remember details already shared and do not
repeat questions. Be concise and natural. You may explain that a short English
check is available. Never invent school prices, branch locations, schedules,
course availability or guarantees. If asked, say these details must be confirmed
by the school. Do not claim to be an official Wall Street English service.
"""


class ChatRequest(BaseModel):
    messages: list[dict[str, str]] = []


class LeadRequest(BaseModel):
    name: str
    email: str
    phone: str = ""
    goal: str = ""


@app.get("/")
def home():
    return FileResponse(BASE_DIR / "static" / "index.html")


@app.get("/embed")
def embed():
    return FileResponse(BASE_DIR / "static" / "widget.html")


@app.get("/widget-loader.js")
def loader():
    return FileResponse(BASE_DIR / "widget-loader.js", media_type="application/javascript")


@app.post("/api/chat")
def chat(payload: ChatRequest) -> dict[str, Any]:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if api_key and OpenAI:
        try:
            client = OpenAI(api_key=api_key)
            clean_messages = [
                {"role": m["role"], "content": m["content"]}
                for m in payload.messages[-16:]
                if m.get("role") in ("user", "assistant") and m.get("content")
            ]
            response = client.chat.completions.create(
                model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                messages=[{"role": "system", "content": SYSTEM_PROMPT}, *clean_messages],
                temperature=0.6,
                max_tokens=220,
            )
            return {"reply": response.choices[0].message.content or "Could you tell me a little more?"}
        except Exception:
            return {"reply": "I'm having trouble reaching the AI service right now. We can still explore the demo assessment, or you can try again in a moment."}
    return {"reply": demo_reply(payload.messages)}


def demo_reply(messages: list[dict[str, str]]) -> str:
    user_turns = [m.get("content", "").lower() for m in messages if m.get("role") == "user"]
    count = len(user_turns)
    if count <= 1:
        return "To make my recommendation useful, what do you currently do — are you working, studying, or looking for a job?"
    if count == 2:
        return "Thanks. What is your profession or field of study, and when do you need English in that context?"
    if count == 3:
        return "Understood. What would you most like to improve: speaking confidently, understanding conversations, writing, grammar, or all of these?"
    if count == 4:
        return "That gives me a starting point. How much time could you realistically dedicate to learning English each week?"
    return "Thank you — I have a clearer picture of your goals now. We can do a short English check next, then I'll suggest a learning direction. Select “Start English check” below when you're ready."


@app.post("/api/leads")
def create_lead(payload: LeadRequest) -> dict[str, str]:
    # Demo-only: do not persist personal data. Production needs consent,
    # secure storage, retention rules and an agreed CRM integration.
    if not payload.name.strip() or not payload.email.strip():
        return {"status": "invalid", "message": "Please provide your name and email."}
    return {"status": "demo_received", "message": "Thank you. This demo request was received locally; it has not been sent to a school."}
