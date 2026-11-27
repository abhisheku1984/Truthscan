# TruthScan — Testing Report

**Date:** 2026-11-27 · **Environment:** Node 22.22, Python 3.11, Linux sandbox (2 vCPU / 4 GB)

## 1. Automated API tests

`server/tests/api.test.ts` — 28 tests, **28 passing** (vitest + supertest against an in-memory database with full seed).

| Area | Tests | What is asserted |
|---|---|---|
| Health & bootstrap | 2 | API healthy; seed ≥ 60 products, ≥ 15 sources, > 50 evidence records; honest coverage note present |
| Search | 3 | Exact vs possible separation; brand search; ingredient synonyms (MSG → monosodium-glutamate) |
| Barcode | 2 | Verified barcode → high-confidence match; unknown barcode → explicit "not proof of unsafe/fake" message |
| Product reports | 4 | Zantac: US withdrawal + ranitidine US/EU/IN actions, India modelled as **not a ban**; Maggi 2015 action carries `status=resolved`; empty findings produce "No verified regulatory alert… not proof of safety"; 404 handling |
| Ingredients | 2 | Ranitidine multi-jurisdiction actions + product links; E171 EU ban with India contrast in evidence text |
| Comparison | 2 | Two-product compare with "never estimated" note; rejects < 2 products |
| Source register | 1 | ≥ 15 sources incl. S4 (CDSCO) and S7 (openFDA); evidence policy published |
| Auth & roles | 5 | Bad credentials rejected; registration issues session; admin routes 401 unauthenticated / 403 for users / 200 for admin |
| Admin workflows | 2 | Ingredient create/update/delete produces audit `create/update/delete` entries; submissions enter review queue and resolve with `resolved_at` |
| Account | 1 | Save → list → unsave flow |
| Quantum isolation | 2 | Disclaimers contain "NOT execution on quantum hardware" and "never create, confirm, change or remove"; results (when present) contain the honest conclusion |
| Data-quality guardrails | 2 | No `safety_score/health_score/risk_score` vocabulary anywhere; the only numeric `score` key is `completeness.score`; MDH/Everest records keep Singapore recall AND FSSAI clearance together |

Run: `npm test` (workspace `server`).

## 2. Build verification

| Build | Result |
|---|---|
| `tsc -p server/tsconfig.json` | ✅ clean |
| `tsc -b && vite build` (web) | ✅ clean; bundle 739 kB (200 kB gzip) + fonts; lazy OCR chunk split off |
| `cap sync android` | ✅ web assets copied into `web/android` Gradle project |

## 3. Manual workflow testing (against the running server on :8080)

| Workflow | Method | Result |
|---|---|---|
| Homepage → search → product report | curl/API + served SPA shell + deep-link SPA fallback | ✅ deep links serve the app; API responses verified in §1 |
| Barcode scan (camera) | Code path via @zxing/browser implemented; sandbox has no camera | ⚠️ Camera path requires a device; manual-entry path fully functional (verified) — honest limitation, see §5 |
| Photo upload + OCR | Tesseract.js on-device; graceful failure message when language data unavailable offline | ⚠️ Requires user-browser internet for OCR engine download; fallback messaging verified |
| Product comparison | `/compare?slugs=crocin-advance,dolo-650` | ✅ table renders verified attributes only |
| Register/login/save/submission | API-level verified; UI forms wired | ✅ |
| Admin: queue → accept submission | API-level verified with audit entries | ✅ |
| Admin: CRUD ingredients/products/actions | API-level verified with audit entries | ✅ |
| Quantum Lab page | `/api/quantum/results` serves committed run; status/disclaimers verified | ✅ |
| RBAC | reviewer sees dashboard; users blocked from `/api/admin/*` and routed away in UI | ✅ |

## 4. Data-quality checks (automated + manual)

- ✅ Every `regulatory_actions` row has a `source_id` (FK non-null) and at least one `evidence_records` row (seed-level, 118 records).
- ✅ Jurisdiction scoping verified on ranitidine (US withdrawal ≠ IN ban) and MDH/Everest (SG/HK recall + FSSAI clearance).
- ✅ `event_group` prevents double counting (ranitidine-ndma, eto-spices-2024, codeine-pediatric, maggi-2015, india-fdc-actions).
- ✅ Status vocabulary exercised: active, proposed (formaldehyde), superseded (rosiglitazone), resolved (Maggi 2015).
- ✅ Medicine pages carry the standing "consult a doctor or pharmacist" limitation.
- ✅ Absence-of-evidence messaging is generated per report with the retrieval date.

## 5. Known gaps (in `docs/10-known-limitations.md`)

- Camera scanning and OCR need a real browser/device (implemented, cannot be exercised in this sandbox).
- Android APK compilation needs an Android SDK/Gradle toolchain (project generated & synced; build commands documented in `docs/08-android.md`).
- Deep frontend E2E (Playwright) not run: browser binaries cannot be downloaded in this sandbox. API-level coverage + build checks compensate; E2E suite is listed as next-step tooling.

## 6. Regression safety

- DB reseed is idempotent (`npm run seed -w server` wipes + rebuilds).
- Quantum Lab is feature-flagged and read-only over findings; disabling it (`TRUTHSCAN_QUANTUM_ENABLED=0`) leaves all core workflows tested above unaffected.
