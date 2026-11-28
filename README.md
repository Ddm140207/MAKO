# MAKO

The Autonomous Commerce & Supply Chain Platform.

From business intent to autonomous execution.

## Stack

- Frontend: Next.js (App Router), React, TypeScript, Tailwind, shadcn/ui, TanStack Query
- Backend: FastAPI, SQLAlchemy 2.0, Pydantic, pytest
- Database: PostgreSQL (SQLite for local dev/tests)
- Integrations: Firecrawl, ElevenLabs, Solana (USDC)

## Quick start (backend)

```bash
cd backend
python -m pip install -r requirements.txt
cp .env.example .env
python -m uvicorn app.main:app --reload
```

## Quick start (frontend)

```bash
cd frontend
npm install
npm run dev   # open http://localhost:3000/app (basePath /app)
```

## Tests

Backend:
```bash
cd backend
python -m pytest -q
```

Frontend:
```bash
cd frontend
npm run build
npm run lint
```

## Environment variables

See `backend/.env.example`. The three required integrations:

- `FIRECRAWL_API_KEY` (Firecrawl)
- `ELEVENLABS_API_KEY` (ElevenLabs)
- `SOLANA_PRIVATE_KEY` + `SOLANA_RPC_URL` (Solana)

When not configured, integration endpoints report `configured: false` and do not fabricate success.

## Production

Docker Compose: `docker compose -f infra/docker-compose.yml up`.

## Google login

1. Google Cloud Console > APIs & Services > Credentials > Create OAuth client ID > *Web application*.
2. Authorized JavaScript origins: `http://localhost:3000` (and your production domain).
3. Put the client ID in `backend/.env` as `GOOGLE_CLIENT_ID` and in `frontend/.env.local` as `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.

Without these the Google button is hidden and `/auth/google` returns 503.
