# TruthScan — Data Source Register

Last checked: 2026-11-27. ✅ = accessed/verified live during research.

| # | Source | Jurisdiction | Categories | Access method | Update frequency | Reuse/licensing | Limitations | Last checked |
|---|---|---|---|---|---|---|---|---|
| S1 | FSSAI — main site & advisories ✅ | India | Food, supplements | Web portal, PDFs, press releases | Event-driven | Government work; citation with attribution | No product-level API; advisories in PDF | 2026-11-27 |
| S2 | FSSAI — Food Safety Standards (Additives) Regulations | India | Ingredients | PDF regulations + amendments | Amendment-driven | Same as S1 | Requires manual parsing of amendments | 2026-11-27 |
| S3 | FSSAI FoSCoS licence portal | India | All food FBOs | Web lookup (manual) | Live portal | Public lookup | Not bulk-licensed; used for verification links only | 2026-11-27 |
| S4 | CDSCO — banned drugs list ✅ | India | Medicines | PDF (banneddrugs.pdf) + Gazette S.O./GSR numbers ✅ | Event-driven | Government work; citation | PDFs, table extraction is manual | 2026-11-27 |
| S5 | CDSCO — drug alerts / recalls / FDC actions (e.g., 35 FDCs Apr 2025 ✅) | India | Medicines | Web orders/directives | Event-driven | Citation | Orders sometimes only on state portals | 2026-11-27 |
| S6 | MoHFW / Parliamentary answers (Ranitidine status ✅) | India | Medicines | Web (Lok Sabha answers, PIB) | Event-driven | Public | Statements, not gazette notifications | 2026-11-27 |
| S7 | openFDA food/drug/device enforcement API ✅ | USA | Food, medicines, cosmetics, supplements | REST JSON API (no key; rate limits) ✅ verified live | Weekly | openFDA license (free reuse w/ FDA disclaimer) | US-only actions; recall records ≠ safety verdicts; labels change field names | 2026-11-27 |
| S8 | FDA safety communications & rules ✅ | USA | All 4 | Web pages + Federal Register | Event-driven | Public + citation | US scope only | 2026-11-27 |
| S9 | EU RASFF portal | EU | Food | Searchable web portal | Live | EU reuse policy (with attribution) | No open API; scraping not used | 2026-11-27 |
| S10 | EUR-Lex (food additive regulations, e.g., Reg (EU) 2022/63 on E171) | EU | Ingredients | Web/PDF official journal | Event-driven | EU law reuse | Legal text; summarisation needed | 2026-11-27 |
| S11 | EMA (Article 31 referrals, e.g., ranitidine 2019/2020; sibutramine 2010) | EU | Medicines | Web | Event-driven | EMA reuse policy (attribution) | EU scope | 2026-11-27 |
| S12 | WHO / IARC / JECFA (aspartame 2023 ✅, ethylene oxide Group 1, Minamata Convention) | Global | Ingredients, all | Web news + monographs | Event-driven | WHO terms; citation | Evaluations ≠ national law | 2026-11-27 |
| S13 | Spices Board of India (ETO export testing mandate Apr 2024 ✅) | India | Food (spices) | Web/advisories | Event-driven | Government work | Export scope | 2026-11-27 |
| S14 | Hong Kong CFS & Singapore SFA (MDH/Everest recalls Apr 2024 ✅) | HK / SG | Food | Web press releases | Event-driven | Attribution | Not Indian law | 2026-11-27 |
| S15 | AYUSH Ministry / Supreme Court records (Coronil 2020–24) | India | Supplements | Web | Event-driven | Public | Proceedings, not product science | 2026-11-27 |
| S16 | NIH/NCCIH & LiverTox (Ayurvedic heavy metals; herbal hepatotoxicity) | USA (global evidence) | Supplements | Web fact sheets | Periodic | Public domain (US Gov) | Guidance, not enforcement | 2026-11-27 |
| S17 | EFSA (green tea catechins opinion 2018) | EU | Supplements | Web opinions | Event-driven | EFSA reuse policy | EU risk assessment | 2026-11-27 |
| S18 | Manufacturer packaging / official brand pages | India | All | Manual capture | Per product | Facts of identity only | Ingredient lists change with formulation; flagged with verification dates | 2026-11-27 |

## Evidence policy (applied to every record in the database)
1. Every **regulatory claim** row links to a source in this register + a specific document URL + publication date + retrieval date.
2. Each claim stores: jurisdiction, action type (ban / restriction / recall / withdrawal / not-approved / quality-alert / safety-warning / approval), scope level (ingredient / product / variant / batch / class-effect), and status (active / superseded / resolved).
3. Cross-jurisdiction actions are stored separately; the UI groups them by country and states explicitly when India has taken **no** action.
4. Duplicate notices of the same underlying event (e.g., multi-firm recall series) are linked under one `event_group` and never summed as independent findings.
5. Nothing is published without a source; anything pending verification is shown as pending, not implied.
