# TruthScan — Deployment Guide

## Cost summary (₹50,000 budget)

| Service | Free tier used | Paid later (optional) |
|---|---|---|
| Hosting (web+API) | Cloudflare Pages / Render / Fly.io free tier | ₹0 until traffic grows |
| Database | Self-hosted SQLite (included) **or** Supabase free tier (500 MB) | ₹0 early; Supabase Pro ~$25/mo only if needed |
| Barcode scanning | @zxing (open source, runs on device) | ₹0 |
| OCR | Tesseract.js (runs on device) | ₹0 |
| Quantum Lab | Local PennyLane simulator | ₹0 |
| Android distribution | Sideload / free APK | Google Play one-time developer fee $25 (only if you choose to publish) |
| Domains | — | ~₹800–1,200/year optional |

**No paid API is required for any core feature. Nothing in this codebase makes a paid call.**

## Local development

```bash
# 1. install
npm install

# 2. seed the database (idempotent wipe+reseed)
npm run seed -w server

# 3. run API + web in dev (two terminals)
npm run dev -w server     # http://localhost:8080
npm run dev -w web        # http://localhost:5173 (proxies /api → 8080)

# 4. tests
npm test                  # server API tests (28)

# 5. quantum lab (optional)
python3 -m venv .venv-quantum
.venv-quantum/bin/pip install -r quantum/requirements.txt
.venv-quantum/bin/python quantum/experiment.py
```

## Production build (single origin)

```bash
npm run build             # builds web/ then server/
TRUTHSCAN_JWT_SECRET="$(openssl rand -hex 32)" \
PORT=8080 NODE_ENV=production \
npm start                 # serves web + API from one process
```

The Express server serves `web/dist` with SPA fallback when the folder exists — put it behind any HTTPS reverse proxy (Cloudflare, Caddy, nginx).

## Environment variables

See `.env.example`. Summary:

| Variable | Required | Purpose |
|---|---|---|
| `TRUTHSCAN_JWT_SECRET` | yes (prod) | JWT signing secret — set a long random value |
| `TRUTHSCAN_DB_PATH` | no | SQLite file location (default `server/data/truthscan.db`) |
| `TRUTHSCAN_QUANTUM_ENABLED` | no | `1` (default) / `0` to disable Quantum Lab entirely |
| `PORT` | no | API/web port (default 8080) |
| `NODE_ENV` | no | `production` enables secure cookies |

## Deploy targets (free tier)

### Option A — Render / Fly.io (whole app)
Deploy the repo with build command `npm install && npm run build` and start command `npm start`. Persist `server/data/` on a volume (or switch to Supabase, below).

### Option B — Cloudflare Pages (web) + Render free (API)
Build `web` on Pages with `npm run build -w web` and rewrite all non-asset routes to `/index.html`; point the web `vite.config.ts` proxy equivalent (or a Pages `/api` proxy rule) at the API host. Requires CORS (already enabled) and `credentials: 'include'` (already set).

### Option C — Supabase (managed Postgres + Auth) when ready
1. Create a Supabase project (free tier).
2. Run `supabase/migrations/0001_init.sql` in the SQL editor.
3. Keep the existing API server, but point it at Postgres: replace `server/src/db/index.ts` with a `pg`-backed adapter exposing the same `all/get/run` functions (the SQL uses a portable subset; the only SQLite-specific bits are `datetime('now')` → `now()` and `last_insert_rowid()` → `returning id`, both isolated in the routes).
4. Optional: switch auth to Supabase Auth; the JWT middleware already accepts externally minted tokens with `sub/email/role` claims.

## Operational notes
- Back up `server/data/truthscan.db` (or enable Supabase PITR).
- `npm run seed -w server` rebuilds the curated dataset — do **not** run it in production after manual data entry (it wipes the file).
- Rotate `TRUTHSCAN_JWT_SECRET` to log everyone out.
- Rate limiting at the reverse proxy is recommended for `/api/search` and `POST /api/submissions`.
