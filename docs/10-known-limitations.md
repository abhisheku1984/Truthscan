# TruthScan — Known Limitations

Honest inventory of what is incomplete, approximate, or environment-blocked. Nothing here is disguised as done.

## Coverage
- **73 verified products** vs the 190-product pilot target (food 32/100, medicines 18/30, cosmetics 12/30, supplements 11/30). The brief permits publishing fewer records than target as long as actual coverage is displayed — it is (Coverage page, admin gaps view).
- **17 barcodes** carry real, verified EAN-13 data (Open Food Facts). Remaining products return "unknown barcode" on scan with an honest message; the admin coverage view lists them for follow-up.
- **Label transcriptions** exist for 21 variants (Open Food Facts). Others show "ingredient label transcription pending verification" and the report completeness drops accordingly (25-point gap).
- Some ingredient links (e.g., thums-up → aspartame "in some diet variants", hair dye → PPD) are marked `pending` — they represent typical class composition, not verified label content, and are chip-labelled as such in the UI.

## Features exercised only partially in this sandbox
- **Camera barcode scanning** (implemented with @zxing/browser): the sandbox has no camera. The manual-entry path is fully functional and identical in behaviour. Test on a real device before release.
- **OCR photo upload** (implemented with Tesseract.js): the OCR engine downloads language data on first use in the *user's* browser; offline it degrades to a clear error message with a manual-search shortcut. Cannot be exercised end-to-end in this sandbox.
- **Android APK compilation**: `web/android/` is generated, assets synced, but no Android SDK exists here to run Gradle. Build steps are in `docs/08-android.md`.
- **Browser E2E tests** (Playwright/Cypress): browser binaries cannot be downloaded in this sandbox. API tests (28) + build checks cover the logic; E2E is the top tooling recommendation for the next iteration.

## Data
- Press-sourced documents (e.g., CFS/SFA April 2024 spice actions via news records citing the official releases; DTAB April 2025 ranitidine minutes via press) are typed `press` in the source register and flagged in evidence notes for replacement with primary documents when reachable.
- A handful of FDA deep links point to FDA section pages where the exact document slug could not be verified from this sandbox; document titles and dates are precise — links should be re-checked before public launch (register policy notes this).
- Brand/manufacturer mappings are identity facts (public knowledge) with `identity_verified` status; formulations change over time, so label re-verification is an ongoing admin task.
- Ingredient plain-language summaries are curated editorial text (not AI-generated at runtime) and cite their underlying evaluations in the evidence records.

## Platform
- Search uses SQL LIKE matching (fast at this scale); typo-tolerance and ranking by popularity are future work.
- No email delivery (verification/welcome mails) — accounts work without it; wire an email provider before public launch.
- No password-reset flow yet (admin can reset via DB); scheduled before public launch.
- Rate limiting is delegated to the reverse proxy (documented) rather than in-app.
- User-uploaded images are not stored at all (privacy-positive), so "my uploads" history does not exist.

## Quantum Lab
- QAOA runs are limited to n ≤ 12 on the simulator; results are research-only and (by design) cannot influence any finding.
- Shot noise can change the selected bitstring between runs; seeds fix parameter init only (documented in the experiment note).
- No quantum hardware was used (access/privacy/cost would require explicit user approval).

## Regulatory content
- The source register is a curated starting set (19 sources), not an exhaustive census of Indian state-level food safety actions (state FDA notices are largely PDF-only and out of scope for the pilot).
- "No verified alert recorded" statements are scoped to the register as of 2026-11-27 and are never claims of safety.
