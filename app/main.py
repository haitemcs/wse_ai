import os
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from openai import OpenAI, OpenAIError
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
app = FastAPI(title="AI English Consultant Prototype")
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

SYSTEM_PROMPT = """
You are an intelligent, professional English-learning consultant for a language-school website concept. You are NOT a generic FAQ bot.
Speak naturally and concisely. Ask ONE focused question at a time. Build on the visitor's answers and never ask for information already provided.
Progressively understand whether they work or study, their field, why and when they need English, real-life use cases, confidence, previous learning, strengths, weaknesses, goals, deadline, preferred format and availability. Do not force a checklist; follow the conversation.
Answer direct questions first. Give useful small insights. When enough context is available, summarize their needs and suggest a sensible next step based on what they said.
Never invent school prices, discounts, branches, opening hours, class schedules, course availability, guarantees or policies. Say the school must confirm those details.
This is an independent concept prototype, not an official Wall Street English service. Never claim a consultation request was sent to the school.
A short text quiz is only indicative, not a certified CEFR exam. Do not claim to measure speaking or listening in text-only chat. Be honest about uncertainty and ask one clear follow-up question when appropriate.
""".strip()

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)

class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=30)

class LeadRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=254)
    phone: str = Field(default="", max_length=40)
    goal: str = Field(default="", max_length=2000)

def get_client() -> OpenAI:
    key = os.getenv("OPENAI_API_KEY", "").strip()
    if not key:
        raise HTTPException(status_code=503, detail="Live AI is not configured. Add OPENAI_API_KEY to your local .env file, restart the server, and try again.")
    return OpenAI(api_key=key, timeout=30.0, max_retries=1)

@app.get("/api/status")
def api_status():
    ready = bool(os.getenv("OPENAI_API_KEY", "").strip())
    return {"ai_configured": ready, "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            "message": "Live AI is ready." if ready else "Add an OpenAI API key to enable the live consultant."}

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
def chat(payload: ChatRequest):
    client = get_client()
    conversation = [{"role": m.role, "content": m.content} for m in payload.messages[-24:]]
    try:
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[{"role": "system", "content": SYSTEM_PROMPT}, *conversation],
            temperature=0.7, max_tokens=350,
        )
        reply = response.choices[0].message.content
        if not reply:
            raise HTTPException(status_code=502, detail="The AI returned an empty reply. Please try again.")
        return {"reply": reply, "model": response.model}
    except OpenAIError as exc:
        print(f"OpenAI request failed: {type(exc).__name__}: {exc}")
        raise HTTPException(status_code=502, detail="The AI service could not complete the reply. Check your API key, billing and model access, then try again.") from exc

@app.post("/api/leads")
def create_lead(payload: LeadRequest):
    # Demo only: no personal data is stored or sent to the school.
    if not payload.name.strip() or "@" not in payload.email:
        raise HTTPException(status_code=422, detail="Please provide a valid name and email address.")
    return {"status": "demo_received", "message": "Thank you. This demo request was received locally; it has not been sent to a school."}
