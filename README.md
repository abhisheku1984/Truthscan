# TruthScan

**Know What You Use. Know What You Consume.**

TruthScan is an India-first product safety intelligence platform for food, medicines, cosmetics and health supplements. It turns official regulatory records into clear, honest product reports — every claim dated, jurisdiction-scoped and traceable to its source. It never issues safety scores.

## What's in this repository

| Path | What it is |
|---|---|
| `web/` | React + TypeScript + Vite + Tailwind responsive web app (consumer UI + admin dashboard) and the Capacitor Android project (`web/android/`) |
| `server/` | Node 22 + Express + TypeScript API, SQLite (portable SQL), JWT auth with roles, audit logging |
| `quantum/` | **TruthScan Quantum Lab** — PennyLane QAOA experiment vs classical baselines (simulated, feature-flagged, research-only) |
| `supabase/migrations/` | The same schema as PostgreSQL DDL for managed deployment |
| `docs/` | Research findings, source register, architecture, quantum experiment note, testing report, deployment & Android guides, decisions log, known limitations |

## Quick start

```bash
npm install
npm run seed -w server        # build + seed the verified dataset (idempotent)
npm run build                 # build web + server
PORT=8080 npm start           # serve everything on http://localhost:8080
```

Development mode (hot reload):

```bash
npm run dev -w server         # API on :8080
npm run dev -w web            # web on :5173 (proxies /api)
```

Tests: `npm test` (28 API tests). Quantum Lab: see `docs/05-quantum-lab-experiment.md`.

## Demo accounts

| Email | Password | Role |
|---|---|---|
| `admin@truthscan.in` | `Truthscan#Admin2026` | admin |
| `reviewer@truthscan.in` | `Truthscan#Demo2026` | reviewer |
| `demo@truthscan.in` | `Truthscan#Demo2026` | user |

(Change these before any public deployment.)

## Core principles (enforced in code and tests)

1. **No invented facts** — only verified, sourced, dated information is published.
2. **Jurisdiction matters** — a US FDA action is never shown as an Indian ban.
3. **Scope matters** — batch recalls, product recalls and ingredient restrictions stay separate.
4. **Absence of evidence is not evidence of safety** — every report says so explicitly.
5. **Medicines** — informational only; always consult a doctor or pharmacist for medical decisions.
6. **Quantum Lab is research** — simulated, isolated, and can never change a regulatory finding.

## Documentation map

- Research & source register: `docs/01-research-findings.md`, `docs/02-source-register.md`
- Design system & architecture: `docs/03-design-system.md`, `docs/04-architecture.md`
- Quantum Lab experiment note: `docs/05-quantum-lab-experiment.md`
- Testing & delivery: `docs/06-testing-report.md`, `docs/07-deployment.md`, `docs/08-android.md`
- Decisions & limitations: `docs/09-decisions-log.md`, `docs/10-known-limitations.md`

## Budget

Everything runs on free/open-source tooling. There are no paid APIs and no recurring costs in the codebase. See `docs/07-deployment.md` for the full cost table (₹0 until you choose a Play Store listing or a managed DB beyond free tier).
