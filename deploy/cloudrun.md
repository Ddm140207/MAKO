# Google Cloud Run deployment

## Backend
```bash
gcloud run deploy mako-backend \
  --source backend \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "DATABASE_URL=...,REDIS_URL=...,SECRET_KEY=...,FIRECRAWL_API_KEY=...,ELEVENLABS_API_KEY=...,SOLANA_RPC_URL=...,CORS_ORIGINS=https://YOUR_FRONTEND_URL"
```

## Frontend
```bash
gcloud run deploy mako-frontend \
  --source frontend \
  --region us-central1 \
  --allow-unauthenticated \
  --build-arg "NEXT_PUBLIC_API_URL=https://YOUR_BACKEND_URL" \
  --set-env-vars "PORT=3000"
```

The backend runs Alembic migrations on startup. Do not commit `.env`.