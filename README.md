# WSE AI Consultant — Concept Prototype

A local, video-ready demonstration of an AI English consultation experience designed to be embedded into a language school's website.

> Independent concept prototype. Not an official Wall Street English product or service. Use of brand assets requires permission.

## Run locally

1. Install Python 3.10+.
2. Create and activate a virtual environment.
3. Install dependencies: `pip install -r requirements.txt`
4. Copy `.env.example` to `.env` and optionally add your OpenAI API key.
5. Start: `uvicorn app.main:app --reload`
6. Open http://127.0.0.1:8000

Without an API key, the demo uses a local guided conversation so the video walkthrough still works. With a key, the consultant uses the OpenAI API. Never put the API key in browser JavaScript or commit your .env file.

## Demo flow

- Visitor opens the website-style preview.
- Floating consultant asks about their goals, work/studies and learning preferences.
- Visitor can start a short English check inside the chat.
- The prototype gives an indicative result and learning recommendation.
- Visitor can submit a sample consultation request.

The assessment is a demonstration only, not a validated CEFR examination or certificate. Listening and speaking are not formally measured in this text-only prototype.

## Embedding concept

The included `widget-loader.js` demonstrates how a host website could load the assistant in an iframe. In a real deployment, host domains, security headers, privacy notices, consent, CRM integration and accessibility would need to be configured with the client.

## Project structure

- `app/main.py` — FastAPI routes and optional AI integration
- `static/index.html` — school-site preview
- `static/widget.html` — embedded assistant interface
- `static/styles.css` — visual styling
- `static/app.js` — consultation and assessment interactions
- `widget-loader.js` — host-site embed loader
