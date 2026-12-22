# AI English Consultant — Concept Prototype

A local prototype of an AI-powered English-learning consultant designed to demonstrate an embeddable language-school website assistant.

> Independent concept prototype. Not an official Wall Street English product or service. Use of brand assets requires permission.

## Requirements
- Python 3.10+
- An OpenAI API key with API access and billing enabled

## Run locally (Windows PowerShell)
```powershell
git clone https://github.com/haitemcs/wse_ai.git
cd wse_ai
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `.env` and add your key:
```env
OPENAI_API_KEY=your_real_api_key_here
OPENAI_MODEL=gpt-4o-mini
```

Start the server:
```powershell
uvicorn app.main:app --reload
```
Open http://127.0.0.1:8000.

**Live AI requires a valid API key.** There is no scripted chatbot fallback. If the key is missing or the provider request fails, the interface displays an explicit error. Never put the API key in browser JavaScript or commit your `.env` file.

## AI consultant
- Uses a real OpenAI model through the Python backend.
- Uses conversation history for multi-turn context.
- Asks one relevant question at a time and avoids repeating known details.
- Explores work/studies, English use cases, goals, confidence, challenges, deadlines and learning preferences.
- Makes grounded suggestions and never invents school prices, locations, schedules or availability.

## Assessment and consultation
The eight-question grammar, vocabulary and communication check is an indicative demo, not a validated CEFR test or certificate. It does not formally measure listening, speaking or writing.

The consultation form is demo-only: it does not store personal data or send a lead to the school. Production requires consent, secure storage, retention rules and an agreed CRM integration.

## Embedding
`widget-loader.js` demonstrates loading the assistant in an iframe. A real integration needs approved brand assets, host-domain configuration, security headers, privacy notices, accessibility review and CRM integration.

## Structure
- `app/main.py` — FastAPI backend and live OpenAI integration
- `static/index.html` — website preview
- `static/widget.html` — embedded assistant
- `static/styles.css` — styling
- `static/app.js` — chat and assessment
- `widget-loader.js` — embed loader
