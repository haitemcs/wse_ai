# WSE AI Consultant — Concept Prototype

A local, video-ready demonstration of an AI-assisted English consultation and short placement-check experience. It is designed to illustrate how a language school could help prospective students explore their goals, get answers to common questions and request a follow-up.

> **Independent concept prototype.** This is not an official Wall Street English product or service. Brand names and visual assets are used only to demonstrate a possible tailored experience; obtain permission before any public or commercial use.

## What the demo shows

- A responsive school-style landing page with a floating assistant.
- A guided consultation that asks about a visitor's goals and learning needs.
- Optional OpenAI-powered responses when an API key is configured.
- A local guided fallback so the walkthrough works without an API key.
- An eight-question English sample covering grammar, vocabulary and practical communication.
- Explanations after each answer and cautious, indicative feedback.
- A sample consultation-request form.

The short quiz is **not** a validated CEFR examination and must not be marketed as a reliable level certification. It does not formally assess speaking, listening or writing.

## Run locally

1. Install Python 3.10+.
2. Create and activate a virtual environment.
3. Install dependencies: `pip install -r requirements.txt`.
4. Copy `.env.example` to `.env` and optionally add your OpenAI API key.
5. Start the app: `uvicorn app.main:app --reload`.
6. Open [http://127.0.0.1:8000](http://127.0.0.1:8000).

Without an API key, the assistant uses a local guided conversation. With a key, it uses the configured OpenAI model. Never put an API key in browser JavaScript or commit your `.env` file.

## Project structure

- `app/main.py` — FastAPI routes and optional AI integration.
- `static/index.html` — school website concept preview.
- `static/widget.html` — embedded assistant interface.
- `static/styles.css` — landing page and widget styling.
- `static/app.js` — consultation, sample test and lead-form interactions.
- `widget-loader.js` — small script demonstrating website embedding.

## Before a real school deployment

This repository is a prototype, not a production-ready student-management system. A real deployment should include:

- School-approved content, course details, prices, schedules and branch information.
- A reviewed consultation flow and teacher-approved assessment questions.
- A real, secure lead destination such as the school's CRM or an approved inbox.
- Explicit consent, a privacy notice, retention/deletion rules and access controls.
- Rate limiting, server-side validation, monitoring and error handling.
- Approved website domains, security headers, accessibility checks and mobile testing.
- Human handoff for uncertain answers, complaints and sensitive requests.

The current lead endpoint intentionally does not persist personal information. The sample form only demonstrates the interaction and confirms locally that it was received.
