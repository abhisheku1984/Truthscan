# TruthScan — Phase 1 Research Findings

Research date: 2026-11-27. Sources checked live where marked ✅.

## 1. Regulatory & data source research (India first)

### India
| Source | What it offers | Access | Integration feasibility |
|---|---|---|---|
| **FSSAI** (fssai.gov.in) ✅ | Food standards regulations, additives regulations, press releases/advisories, Food Import Clearance System (FICS), Jaivik Bharat organic database, Eat Right India portal | Web portals + PDFs. **No public product-level API** | Manual/periodic ingestion of advisories and regulation PDFs; FoSCoS licence verification links |
| **CDSCO** (cdsco.gov.in) ✅ | Banned drugs list (GSR/S.O. notifications under Sec 26A, Drugs & Cosmetics Act 1940), drug alerts, recall notices, approval lists | Web + downloadable PDFs ✅ (banneddrugs.pdf verified live) | Document-based ingestion; each claim cites gazette number + date |
| **Ministry of Health & Family Welfare** | Policy, parliamentary answers (very useful for "is X banned in India?" ground truth ✅) | Web | Citation source |
| **Spices Board of India** | Export testing mandates (e.g., ETO testing Apr 2024) | Web/advisories | Citation source |
| **AYUSH Ministry** | Licensing/advisories for Ayurvedic products (e.g., Coronil show-cause 2020) | Web | Citation source |

### International
| Source | What it offers | Access | Integration feasibility |
|---|---|---|---|
| **US openFDA** ✅ | `api.fda.gov/{food,drug,device}/enforcement.json` — recall/enforcement records 2004→present, **updated weekly**, JSON, no key needed (rate-limited), public license (CC0-ish) ✅ verified live | REST API | Best structured source globally; used to seed recall evidence with recall numbers |
| **US FDA** | Recalls press pages, import alerts, safety communications (ranitidine withdrawal request Apr 2020), proposed rules (formaldehyde in hair smoothing Jan 2024), OTC monograph decisions (hydroquinone, triclosan) | Web pages | Citation + periodic sync of safety alerts |
| **EU RASFF** (food.ec.europa.eu) | Rapid Alert System for Food and Feed — searchable notifications (border rejections, alerts) | Web portal (searchable; no open API) | Manual search + citation |
| **EMA** (ema.europa.eu) | Article 31 referrals, DHPCs, withdrawal decisions (e.g., sibutramine 2010, ranitidine 2019/2020) | Web | Citation source |
| **European Commission (food additives)** | Authorised food additives list + bans (e.g., E171 titanium dioxide Reg (EU) 2022/63) | EUR-Lex | Citation source |
| **WHO / IARC / JECFA** | Safety evaluations (aspartame 2023 joint IARC/JECFA release; ethylene oxide Group 1), Minamata Convention (mercury in cosmetics) | Web | Citation source |
| **UK COT, Health Canada, TGA, SFA (Singapore), CFS (Hong Kong)** | National recalls/restrictions (e.g., SFA/CFS MDH & Everest spice recalls Apr 2024 ✅) | Web | Jurisdiction-tagged evidence |

### Key research conclusions
1. **No single official API covers Indian product-level safety data.** TruthScan must be an evidence-curation platform: structured records whose every regulatory claim points to a dated, scoped, jurisdiction-tagged source document.
2. **Jurisdiction scoping is the decisive trust problem.** Verified live examples:
   - *Ranitidine*: US FDA asked for removal of all products (Apr 2020); EMA applied NDMA limits; **India's CDSCO has NOT banned it** (Govt. statement, Dec 2024: "no proposal to prohibit"; DTAB ordered a fresh ICMR study Apr 2025). A blanket "unsafe/banned" label would be false for India.
   - *MDH & Everest spice mixes*: recalled by Hong Kong CFS and Singapore SFA (Apr 2024, ethylene oxide); **FSSAI testing found no ETO in Indian samples (May 2024)** and there was no Indian recall.
   - *Potassium bromate*: banned in India (FSSAI, 2016) as flour treatment agent — an Indian ban that must be shown even though it is permitted elsewhere historically.
3. **Duplicated notices must not be counted twice** — e.g., one NDMA valsartan event generates many per-firm recall records (openFDA) but is one contamination event; CDSCO's 2016 FDC ban and the 2025 ban of 35 more FDCs are distinct actions.
4. **A missing alert never proves safety.** Coverage metrics must always be displayed ("X of Y planned products verified").

## 2. Consumer app / design research
Studied flows of Apple, Uber, Airbnb, Stripe, Linear, Notion, Duolingo, Yuka, Open Food Facts:
- **Yuka**: single-glance product verdict + drill-down. We deliberately *reject* the single score (unsupported by regulators); we adopt its immediacy through **clear status badges** (Banned / Restricted / Recalled / Withdrawn / Not approved / Quality alert / Safety warning / No verified alert) with scope chips (Product / Variant / Batch / Ingredient / Class-effect).
- **Open Food Facts**: open barcode corpus + contributor model → we adopt barcode-first search and community submission + admin verification queue.
- **Stripe/Linear/Notion**: information density, restrained color, typographic hierarchy, token-driven spacing (4/8px grid), purposeful motion.
- **Apple/Airbnb**: generous whitespace on marketing surfaces, card-based content, respectful empty/loading/error states.

## 3. Technology research (cost-controlled)
| Need | Choice | Why | Cost |
|---|---|---|---|
| Web app | React 18 + TS + Vite + Tailwind | Fast, supported, huge ecosystem | Free |
| Backend | Node 22 + Express + TS | One language across stack | Free |
| DB (self-hosted) | `node:sqlite` (built-in) with SQL written in **portable Postgres-compatible DDL subset** | Zero native build issues in restricted networks; identical schema shipped as `supabase/migrations` for production Postgres/Supabase | Free |
| Auth | Email+password (bcrypt), JWT (httpOnly cookie + bearer for tests), role-based (user/reviewer/admin) | No third-party identity cost | Free |
| Barcode | @zxing/browser (open source, MIT) + manual entry fallback | Camera-based EAN/UPC scanning | Free |
| OCR | tesseract.js (client-side worker, Apache-2.0) + manual correction UI | No server GPU needed | Free |
| Android | Capacitor wrapping the responsive web build | One codebase, store-ready project | Free (Play Store one-time $25 if published — user decision) |
| Hosting | Cloudflare Pages/Vercel (free tier) + Fly.io/Render free tier or Supabase free tier for API/DB | Documented in 07-deployment.md | Free tier |
| Quantum Lab | PennyLane (Apache-2.0) + numpy/scipy on local simulator | Genuine quantum circuits; no cloud quantum account | Free |

**Stack deviation note**: the prompt preferred Supabase. The sandbox cannot provision a Supabase project (external account), so the deliverable is: (a) a fully working self-hosted API+DB with the exact relational schema, (b) `supabase/migrations/0001_init.sql` — the same schema in Postgres DDL — and (c) an adapter seam in `server/src/lib` so moving to Supabase is configuration, not a rewrite. Financially this is strictly better for a ₹50,000 budget: ₹0 until traffic justifies Supabase's free tier.

## 4. Quantum AI feasibility research (evidence-led)
Candidate workflows evaluated honestly:

| Candidate | Problem | Verdict |
|---|---|---|
| **Evidence-review prioritisation** under a fixed reviewer-hour budget | 0-1 knapsack / constrained selection over weighted priority features (documented, operational — **not** a safety score) | **Selected for the first experiment.** Small n (≤ 12 candidate records) fits simulators; QAOA is a genuine quantum method with classical baselines (greedy + exact DP). Honest expectation: no advantage at this size — the experiment exists to demonstrate methodology, reproducibility and honest reporting. |
| Product-record matching via quantum kernels | Kernel estimation on quantum feature maps | Rejected for v1: state-preparation cost dominates; classical TF-IDF/embeddings are strictly better documented and cheaper. Kept as documented future work. |
| Large-scale recall-graph optimisation | QUBO over thousands of records | Rejected: simulator resource limits (2^n states) make n>~20 impractical locally; no credible advantage demonstrated in literature at this scale. |

Documented constraints (to be repeated in the product UI):
- QAOA on simulators is **simulation**, not quantum hardware execution.
- No credible quantum advantage has been demonstrated for these problems at product-relevant sizes; classical solvers are expected to win or tie. TruthScan reports this openly in Quantum Lab.
- Simulator limits: state-vector memory grows 2^n; this experiment caps n = 12 qubits (≈ 64 KB state vector — comfortable on 2 CPU / 4 GB RAM).
- Quantum outputs can never create, change or remove a regulatory finding; the module is feature-flagged (`TRUTHSCAN_QUANTUM_ENABLED`) and non-blocking for every core workflow.

## 5. Legal/compliance notes
- Regulatory source documents are cited (title, publisher, URL, date) — quotation is limited to short attributed summaries; no wholesale republication of official texts.
- openFDA data license permits reuse with disclaimer (FDA disclaimer retained in-source).
- Photos/OCR: user uploads are treated as unverified hints only; stated in the UI before upload.
- No health claims, no diagnoses, no dosage advice anywhere in the product (medicines section is informational + "consult a doctor/pharmacist" directive, per product rules).
