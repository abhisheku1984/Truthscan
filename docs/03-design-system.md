# TruthScan — Design System

## Identity
- **Name:** TruthScan · **Tagline:** Know What You Use. Know What You Consume.
- **Logo:** scan-frame corners (verification frame) + green/saffron checkmark; dark ink tile. SVG in `web/src/components/Logo.tsx` + `web/public/favicon.svg`.
- **Voice:** calm, precise, honest. Says "insufficient verified information" instead of hedging; never hypes.

## Colour tokens (`web/tailwind.config.js`)

| Token | Value | Use |
|---|---|---|
| ink-950→600 | `#071613` → `#2A5C51` | text, dark surfaces (footer/hero) |
| verify-50→900 | `#EFFAF5` → `#093D2E` | primary brand (green = verified/checked) |
| saffron-50→900 | `#FFF6ED` → `#6B2E12` | accent (India warmth), highlights, CTAs |
| surface / card / sunken | `#F6F9F7` / `#FFFFFF` / `#EDF3F0` | page / card / inset |
| line / line-strong | `#DDE8E2` / `#C2D4CB` | borders |
| status.* | ban `#B4232B`, recall `#C2410C`, restriction `#B7791F`, withdrawal `#7C3AED`, quality `#D97706`, safety `#DC2626`, approval `#0E7C5A`, advisory `#2563EB`, proposed `#7C3AED` | action semantics only — never decorative |

Status colours encode regulatory meaning exclusively: a red chip always means a ban-class action, never "error".

## Typography
- **Display/UI:** Plus Jakarta Sans Variable (bundled via @fontsource-variable).
- **Body:** Inter Variable.
- Scale: 12/13px meta · 15px body (`prose-ts`) · 18–21px card titles · 30–42px page titles (fluid `sm:` steps) · tracking-tight on headings.

## Spacing & shape
- 4/8px grid; container `max-w-7xl` with responsive gutters.
- Radii: cards `1rem` (rounded-2xl), hero panels `1.25–1.75rem`, buttons/chips full pills.
- Shadows: `shadow-card` (rest), `shadow-lift` (hover/hero), `shadow-glow` (focus rings on search).

## Components (`web/src/components/`)
- `Logo` — light/dark variants.
- `Chips` — `ActionChip` (Banned/Recalled/Restricted/Withdrawn/Not approved/Quality alert/Safety warning/Approved/Labelling rule/Advisory), `ScopeChip` (Ingredient/Product/Variant/Batch/Class-level), `StatusChip` (Active/Proposed/Superseded/Resolved), `JurisdictionChip` (India vs rest), `VerificationChip`.
- `States` — `LoadingState`, `EmptyState`, `ErrorState`, `InsufficientInfo` (the mandated "insufficient verified information" block), `NotFoundState` (honest unknown-result copy).
- `SearchBar` — debounced suggestions split into Exact/Possible/Ingredient, keyboard + touch friendly; scan & photo shortcuts below.
- `ActionCard` — the evidence unit: action chips, regulator, dates, event-group note, evidence list with source links, source-document footer, class-scope warning note.
- `Layout` — sticky glass header, responsive nav drawer, trust-signalling footer.

## Signature screens
1. **Homepage** — hero mesh gradient + grid fade, search-first, category cards, 3-step how-it-works, dark "signature report" showcase with a live-style Zantac mini-report, evidence transparency grid, coverage snapshot, methodology teaser, FAQ accordion.
2. **Product Intelligence Report** — header with verification chips + completeness ring (SVG, colour-coded ≥70/≥40), summary strip, product actions → ingredients (label transcription + linked ingredient explanations) → ingredient-level actions, sticky sidebar: country-wise picture (incl. India "no action" statement for medicines), limitations panel, match confidence, sources.
3. **Scan** — camera viewport with scan frame overlay, permission-failure state, manual entry parity, unknown-barcode honesty copy.
4. **Upload** — drag/drop + capture, on-device OCR with "unverified input" warning, extracted-field rows with search jumps, raw text disclosure.
5. **Admin** — 12-tab dashboard: stats, review queue (assign/transition), submissions (accept/reject + notes), full CRUD tables with create/edit forms for products/ingredients/actions/evidence/sources, imports, users & roles, audit history with before/after JSON, coverage gaps.
6. **Quantum Lab** — guardrail trio, problem formulation, results table (exact/greedy/QAOA, gaps, qubits/depth/shots/runtime), honest conclusion + limitations + reproducibility card.

## Motion
- Restrained: `animate-rise` on hero/results, `animate-fade` on dropdowns, 200ms hover transitions, `active:scale-[0.98]` on buttons. No decorative looping animation. `prefers-reduced-motion` respected by keeping motion short and non-essential.

## Responsive rules
- Mobile-first; the mobile web is the app-shell baseline used by the Android build.
- Grid collapse order: 1-col → 2-col (sm) → 3/4-col (md/lg); product report sidebar stacks below content under `lg`.
- Tap targets ≥ 44px; camera/OCR flows designed around one-handed use.

## Accessibility
- Semantic headings, labelled inputs, `aria-label`s on icon buttons, focus-visible rings (verify-500), sufficient contrast (ink on white ≥ 7:1, status chips on tinted backgrounds ≥ 4.5:1), `details/summary` FAQ (keyboard-native).
