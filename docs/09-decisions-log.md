# TruthScan — Decisions & Assumptions Log

| # | Decision | Rationale | Alternative rejected |
|---|---|---|---|
| 1 | **No aggregate safety scores anywhere** | No regulator issues one; any score would be invented. The platform shows typed, scoped, dated actions + a *data completeness* score instead | Yuka-style single score |
| 2 | **Jurisdiction-first data model** | Verified cases (ranitidine: US withdrawal vs no Indian ban; MDH spices: SG/HK recalls vs FSSAI clearance) show that flattening countries would produce false statements | Global "safe/unsafe" verdict |
| 3 | **Scope levels on every action** (ingredient/product/variant/batch/class_effect) | A batch recall is not a product recall; a veterinary diclofenac ban says nothing about human diclofenac | Generic warning box |
| 4 | **Event groups for duplicate notices** | One contamination event generates many recall records (openFDA); counting them separately would inflate findings | Count all notices |
| 5 | **SQLite (node:sqlite) for self-host, Postgres DDL shipped for Supabase** | Sandbox cannot provision Supabase; node:sqlite needs no native builds on restricted networks; schema is portable | Supabase-only (blocked), better-sqlite3 (native build failed) |
| 6 | **Express monolith serving SPA + API (single origin)** | ₹0 hosting, no CORS surface, simplest ops for a solo maintainer | Separate deployments from day one |
| 7 | **JWT in httpOnly cookie (+ Bearer for tests)** | XSS-resistant session handling with test convenience | localStorage tokens |
| 8 | **Client-side OCR (Tesseract.js)** | Keeps user photos on-device; no server cost; output is lab-tested as unverified hints | Server OCR API (cost/privacy) |
| 9 | **@zxing for barcode** | MIT, mature, maintained; manual entry fallback designed as first-class | Native-only scanner (would break web) |
| 10 | **PennyLane QAOA vs greedy+DP on review-prioritisation knapsack** | Matches the mandated "first experiment" brief; small n fits simulators; classical baselines built first | Quantum kernels for product matching (state-prep cost dominates; documented as future work) |
| 11 | **Quantum Lab feature-flagged + read-only over findings** | Core app must work with the module disabled; research can never alter a regulatory finding | Inline "AI/quantum" verdicts |
| 12 | **Seed dataset: 73 products (vs pilot target 190)** | Only verifiable records published; the brief explicitly allows publishing fewer with honest coverage display. 24 records carry real barcodes/labels from Open Food Facts (ODbL); the rest are identity-verified with pending label transcription | Inventing records to hit targets |
| 13 | **Verification statuses (`verified` / `identity_verified` / `needs_review` / `unverified`)** | Distinguishes "identity known" from "fully evidenced"; UI surfaces it | Binary verified flag |
| 14 | **Press documents allowed in the source register, typed as `press`** | Some official events (CFS/SFA April 2024 releases, DTAB minutes) are only reachable via high-quality press records at build time; they are labelled as press citing official releases, never as primary regulator docs | Omitting real events or citing them without a source |
| 15 | **Medicines: informational only, standing referral to doctors/pharmacists** | Non-negotiable safety rule from the brief | Symptom checkers, dosage info |
| 16 | **Demo accounts seeded (admin/reviewer/user)** | Enables immediate evaluation; documented on the login screen; change passwords before any public deployment | No demo data |

## Assumptions
- The sandbox date (2026-11-27) is the verification date for all seeded evidence ("as of" statements use it).
- Open Food Facts transcriptions (ODbL) are labelled as community-sourced; they carry `verified=1` on the barcode link because they came from the source database, with the source recorded in evidence notes.
- Brand/manufacturer facts (e.g., Dolo 650 → Micro Labs) are treated as public identity facts with `identity_verified` status and a pending label check.
- The Android APK is not compiled in this sandbox (no Android SDK); the Gradle project is generated, synced and documented.
- User-provided images are processed on-device and discarded; no image storage was built (Supabase Storage seam left for later, documented in architecture).
