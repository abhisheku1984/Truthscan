# TruthScan — Architecture

## Overview

```
┌────────────────────────────────────────────────────────────────────┐
│  Clients                                                            │
│  ├─ Responsive web app (React 18 + TS + Vite + Tailwind)            │
│  │   ├─ Consumer UI (search, reports, scan, OCR, compare, account)  │
│  │   └─ Admin dashboard (verification queue, CRUD, audit)           │
│  └─ Android app (Capacitor 6 wrapping the same web build)           │
└───────────────┬────────────────────────────────────────────────────┘
                │ HTTPS, same-origin /api (JSON, httpOnly JWT cookie)
┌───────────────▼────────────────────────────────────────────────────┐
│  API server (Node 22 + Express + TypeScript)                        │
│  ├─ routes: auth · public · account · admin · quantum               │
│  ├─ middleware: auth (JWT + roles) · audit logging · error handling │
│  ├─ lib: search · report assembly · completeness scoring            │
│  └─ serves the built web app in production (single origin)          │
└───────────────┬────────────────────────────────────────────────────┘
                │ SQL (portable subset)
┌───────────────▼────────────────────────────────────────────────────┐
│  Database                                                           │
│  ├─ Dev/self-host: SQLite via node:sqlite (zero native builds)      │
│  └─ Production: PostgreSQL / Supabase — same DDL in                 │
│     supabase/migrations/0001_init.sql                               │
└────────────────────────────────────────────────────────────────────┘

Quantum Lab (optional, feature-flagged):
  quantum/experiment.py (PennyLane) → results/quantum_results.json
  → GET /api/quantum/results   (read-only; never writes to findings)
```

## Why this stack (vs the preferred Supabase-first stack)

| Decision | Rationale | Financial impact |
|---|---|---|
| Self-hosted API + SQLite now, Supabase-ready DDL shipped | The development sandbox cannot provision a Supabase project (external account). The relational schema is written in portable SQL and shipped twice: SQLite for self-hosting, `supabase/migrations/0001_init.sql` for Postgres. Moving to Supabase later is configuration (connection + auth adapter), not a rewrite. | ₹0 today; Supabase free tier covers early growth |
| Node 22 built-in `node:sqlite` instead of better-sqlite3 | No native compilation needed (restricted networks cannot fetch node headers); zero install failures | ₹0 |
| Express + zod | Boring, supported, cheap to host (Fly.io/Render/Railway free tiers) | ₹0 |
| Capacitor (not Flutter/React Native) | One codebase for web + Android; the mobile app is the same responsive UI in a native shell with native camera for scanning | ₹0 |
| Tesseract.js (client-side OCR) | No server GPU/cost; user images stay on-device | ₹0 |
| @zxing/browser barcode | Open source, MIT, mature EAN/UPC decoding | ₹0 |
| PennyLane local simulator | Genuine quantum circuits without a cloud quantum account | ₹0 |

## Database design highlights

- **Evidence chain:** `sources` → `source_documents` → `evidence_records` → `regulatory_actions` → `affected_products/ingredients/batches`. Every published regulatory claim has traceable evidence (enforced in review workflow + tests).
- **Scope separation:** actions carry `scope_level` (ingredient / product / variant / batch / class_effect) and separate link tables per scope — findings are never merged into generic warnings.
- **Deduplication:** `event_group` marks notices describing one underlying event (e.g., the ranitidine NDMA saga, the 2024 spice recalls); the report shows `event_group_count` separately from raw counts.
- **Status modelling:** `active / proposed / superseded / resolved / stayed` — e.g., the Maggi 2015 ban is `resolved`; the FDA formaldehyde rule is `proposed`; rosiglitazone's EU suspension is `superseded`.
- **Roles:** `users.role` (user/reviewer/admin) + `admin_roles` grant table; `audit_logs` records every privileged write with before/after JSON.
- **Data completeness:** computed per report from a documented weighted checklist (see methodology), never a safety score.

## API surface (summary)

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register\|login\|logout`, `GET /api/auth/me` |
| Public | `GET /api/categories\|search\|products/:slug\|barcode/:code\|ingredients/:slug\|compare\|actions\|sources\|coverage` |
| Submissions | `POST /api/submissions` (public; queued for review) |
| Account | `GET/POST/DELETE /api/me/saved`, `GET /api/me/submissions` |
| Admin (reviewer/admin) | `GET /api/admin/stats\|review-queue\|submissions\|users\|audit\|imports\|coverage\|reference`; CRUD `products\|ingredients\|actions\|evidence\|sources`; `PATCH review-queue/:id\|submissions/:id\|users/:id/role`; `POST /imports` |
| Quantum Lab | `GET /api/quantum/status\|runs\|results`, `POST /api/quantum/run` (saved results only; flag-gated) |

## Security design

- Passwords: bcrypt (cost 10). JWT (12h) delivered as **httpOnly, SameSite=Lax cookie** (Bearer accepted for tests/scripts).
- Roles enforced per-route (`requireRole`); user-management is admin-only.
- All privileged writes pass through `audit()` (user, entity, action, before/after).
- Zod validation on every write endpoint; parameterised SQL everywhere (no string interpolation of user data except fixed table names from a whitelist in the CRUD helper).
- Headers: `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`.
- Secrets: `TRUTHSCAN_JWT_SECRET` from environment (`.env.example` provided); no service-role keys anywhere in frontend or Android bundles.
- User uploads (OCR) are processed **on-device** and never persisted; OCR output is labelled unverified everywhere.

## Serving model

- Dev: `vite` dev server (port 5173) proxies `/api` → API (port 8080).
- Prod: `npm run build` → Express serves `web/dist` + API on one origin (no CORS surface). SPA fallback for deep links.
