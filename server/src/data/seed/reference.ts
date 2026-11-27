export const countries = [
  { iso_code: 'IN', name: 'India' },
  { iso_code: 'US', name: 'United States' },
  { iso_code: 'EU', name: 'European Union' },
  { iso_code: 'SG', name: 'Singapore' },
  { iso_code: 'HK', name: 'Hong Kong SAR' },
  { iso_code: 'GB', name: 'United Kingdom' },
  { iso_code: 'GLOBAL', name: 'Global / Multilateral' },
] as const;

export const regulators = [
  { country: 'IN', name: 'Food Safety and Standards Authority of India', short_name: 'FSSAI', website: 'https://www.fssai.gov.in/' },
  { country: 'IN', name: 'Central Drugs Standard Control Organisation', short_name: 'CDSCO', website: 'https://cdsco.gov.in/' },
  { country: 'IN', name: 'Ministry of Health and Family Welfare', short_name: 'MoHFW', website: 'https://mohfw.gov.in/' },
  { country: 'IN', name: 'Ministry of AYUSH', short_name: 'AYUSH', website: 'https://ayush.gov.in/' },
  { country: 'IN', name: 'Spices Board of India', short_name: 'Spices Board', website: 'https://www.indianspices.com/' },
  { country: 'US', name: 'U.S. Food and Drug Administration', short_name: 'US FDA', website: 'https://www.fda.gov/' },
  { country: 'EU', name: 'European Medicines Agency', short_name: 'EMA', website: 'https://www.ema.europa.eu/' },
  { country: 'EU', name: 'European Commission (Food Safety)', short_name: 'EC-Food', website: 'https://food.ec.europa.eu/' },
  { country: 'EU', name: 'European Food Safety Authority', short_name: 'EFSA', website: 'https://www.efsa.europa.eu/' },
  { country: 'SG', name: 'Singapore Food Agency', short_name: 'SFA', website: 'https://www.sfa.gov.sg/' },
  { country: 'HK', name: 'Centre for Food Safety, Hong Kong', short_name: 'CFS', website: 'https://www.cfs.gov.hk/' },
  { country: 'GLOBAL', name: 'World Health Organization', short_name: 'WHO', website: 'https://www.who.int/' },
  { country: 'GLOBAL', name: 'International Agency for Research on Cancer', short_name: 'IARC', website: 'https://www.iarc.who.int/' },
  { country: 'GLOBAL', name: 'Minamata Convention on Mercury', short_name: 'Minamata', website: 'https://minamataconvention.org/en' },
] as const;

export type SeedSource = {
  register_code: string;
  title: string;
  publisher: string;
  jurisdiction: string;
  source_type: 'regulator' | 'gazette' | 'court' | 'api' | 'manufacturer' | 'scientific' | 'ngo' | 'press';
  url: string;
  published_date: string | null;
  retrieved_date: string;
  license_notes: string;
  update_frequency: string;
  documents: { key: string; title: string; url: string; doc_type: string; published_date: string | null; notes: string }[];
};

export const sources: SeedSource[] = [
  {
    register_code: 'S1', title: 'FSSAI official website — advisories, orders and press releases', publisher: 'FSSAI', jurisdiction: 'IN',
    source_type: 'regulator', url: 'https://www.fssai.gov.in/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Government work; cited with attribution', update_frequency: 'Event-driven',
    documents: [
      { key: 'fssai-eto-2024', title: 'FSSAI statement on ethylene oxide testing of Indian spice samples (May 2024)', url: 'https://www.fssai.gov.in/', doc_type: 'page', published_date: '2024-05-21', notes: 'Laboratory reports found no ethylene oxide in MDH/Everest samples tested; reported widely in press (see S14 doc press-eto-2024).' },
    ],
  },
  {
    register_code: 'S2', title: 'Food Safety and Standards (Food Products Standards and Food Additives) Regulations, 2011 — and amendments', publisher: 'FSSAI', jurisdiction: 'IN',
    source_type: 'gazette', url: 'https://www.fssai.gov.in/', published_date: '2011', retrieved_date: '2026-11-27',
    license_notes: 'Government work; cited with attribution', update_frequency: 'Amendment-driven',
    documents: [
      { key: 'fssai-bromate-2016', title: 'FSSAI notification removing potassium bromate and potassium iodate from permitted additives (June 2016)', url: 'https://www.fssai.gov.in/', doc_type: 'pdf', published_date: '2016-06-23', notes: 'Amendment to the 2011 regulations; precipitated by CSE (NGO) testing campaign.' },
      { key: 'fssai-transfat-2021', title: 'FSSAI (Food Products Standards and Food Additives) Amendment Regulations, 2021 — trans fat limits', url: 'https://www.fssai.gov.in/', doc_type: 'pdf', published_date: '2021-02-02', notes: 'Limits industrially produced trans fatty acids to 3% (from 1 Jan 2021) and 2% by weight (from 1 Jan 2022) in oils, fats and food products.' },
      { key: 'fssai-msg-labelling', title: 'FSSAI labelling provisions on added Monosodium Glutamate (INS 621) — Labelling & Display Regulations, 2020', url: 'https://www.fssai.gov.in/', doc_type: 'pdf', published_date: '2020', notes: 'Requires declaration of added MSG; “No added MSG” claims regulated.' },
    ],
  },
  {
    register_code: 'S3', title: 'FoSCoS — Food Safety Compliance System (licence lookup)', publisher: 'FSSAI', jurisdiction: 'IN',
    source_type: 'regulator', url: 'https://foscos.fssai.gov.in/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Public lookup; no bulk licence', update_frequency: 'Live portal', documents: [],
  },
  {
    register_code: 'S4', title: 'List of drugs prohibited for manufacture and sale in India (gazette notifications under Sec 26A, Drugs & Cosmetics Act 1940)', publisher: 'CDSCO', jurisdiction: 'IN',
    source_type: 'gazette', url: 'https://cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Consumer_Section_PDFs/banneddrugs.pdf', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Government work; cited with attribution', update_frequency: 'Event-driven',
    documents: [
      { key: 'cdsco-banneddrugs', title: 'CDSCO consolidated list of banned/prohibited drugs (banneddrugs.pdf)', url: 'https://cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Consumer_Section_PDFs/banneddrugs.pdf', doc_type: 'pdf', published_date: null, notes: 'Verified accessible 2026-11-27. Contains GSR/S.O. numbers and dates, e.g., Rofecoxib (GSR, Dec 2004), Fenfluramine (GSR 499(E), 14.08.1998).' },
    ],
  },
  {
    register_code: 'S5', title: 'CDSCO orders, directives and drug alerts', publisher: 'CDSCO', jurisdiction: 'IN',
    source_type: 'regulator', url: 'https://cdsco.gov.in/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Government work; cited with attribution', update_frequency: 'Event-driven',
    documents: [
      { key: 'cdsco-fdc-2025', title: 'CDSCO directive to state drug controllers to halt manufacture and sale of 35 unapproved Fixed Dose Combinations (April 2025)', url: 'https://cdsco.gov.in/', doc_type: 'order', published_date: '2025-04-18', notes: 'Covered antidiabetics, antihypertensives, antibiotics, pain relievers and others; reported by national press (see press-fdc-2025).' },
    ],
  },
  {
    register_code: 'S6', title: 'Ministry of Health and Family Welfare — parliamentary answers and policy statements', publisher: 'MoHFW', jurisdiction: 'IN',
    source_type: 'regulator', url: 'https://mohfw.gov.in/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Public record', update_frequency: 'Event-driven',
    documents: [
      { key: 'mohfw-ranitidine-2024', title: 'Written reply (Lok Sabha): “No proposal to prohibit manufacture, distribution and sale of Ranitidine in the country” (December 2024)', url: 'https://www.thehindu.com/sci-tech/health/no-proposal-to-prohibit-ranitidine-in-the-country-govt/article68996519.ece', doc_type: 'page', published_date: '2024-12-17', notes: 'Ministerial reply reported by The Hindu; CDSCO has been testing ranitidine samples for NDMA and instructing manufacturers to verify products.' },
    ],
  },
  {
    register_code: 'S7', title: 'openFDA enforcement APIs (food, drug, device recalls)', publisher: 'U.S. Food and Drug Administration', jurisdiction: 'US',
    source_type: 'api', url: 'https://open.fda.gov/apis/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'openFDA license — free reuse with FDA disclaimer', update_frequency: 'Weekly',
    documents: [
      { key: 'openfda-drug-enf', title: 'openFDA drug enforcement reports API', url: 'https://open.fda.gov/apis/drug/enforcement/', doc_type: 'json', published_date: null, notes: 'Recall Enterprise System records, 2004–present. Verified live 2026-11-27 (api.fda.gov).' },
      { key: 'openfda-food-enf', title: 'openFDA food enforcement reports API', url: 'https://open.fda.gov/apis/food/enforcement/', doc_type: 'json', published_date: null, notes: 'Food recalls 2004–present; includes dietary supplement recalls.' },
    ],
  },
  {
    register_code: 'S8', title: 'U.S. FDA — safety communications, rules and guidance', publisher: 'U.S. Food and Drug Administration', jurisdiction: 'US',
    source_type: 'regulator', url: 'https://www.fda.gov/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'US Government work / FDA terms', update_frequency: 'Event-driven',
    documents: [
      { key: 'fda-ranitidine-2020', title: 'FDA Requests Removal of All Ranitidine Products (Zantac) From the Market (1 April 2020)', url: 'https://www.fda.gov/drug-safety-and-availability/fda-requests-removal-all-ranitidine-products-zantac-market', doc_type: 'page', published_date: '2020-04-01', notes: 'NDMA impurity; FDA asked manufacturers to withdraw all prescription and OTC ranitidine products in the US.' },
      { key: 'fda-valsartan', title: 'FDA Updates on Valsartan Recalls (NDMA and NDEA impurities)', url: 'https://www.fda.gov/drug-safety-and-availability/updates-valsartan-recalls-ndma-and-ndea-impurities', doc_type: 'page', published_date: '2018-07-13', notes: 'Series of recalls from July 2018 onward, originating in API made by Zhejiang Huahai.' },
      { key: 'fda-formaldehyde-2024', title: 'FDA proposed rule to ban formaldehyde in hair smoothing products (2024)', url: 'https://www.fda.gov/cosmetics/cosmetics-laws-regulations', doc_type: 'page', published_date: '2024-04-09', notes: 'Proposed rule published in the Federal Register; would ban formaldehyde and formaldehyde-releasing chemicals in hair smoothing/straightening products. Link points to FDA cosmetics regulations section; consult Federal Register docket for rule text.' },
      { key: 'fda-antiseptic-2016', title: 'FDA Issues Final Rule on Consumer Antiseptic Wash Products (2 September 2016)', url: 'https://www.fda.gov/drugs/cder-consumer-antiseptic-wash-products', doc_type: 'page', published_date: '2016-09-02', notes: 'Triclosan and 18 other active ingredients are no longer permitted in OTC consumer antiseptic wash products; rule covers wash products only.' },
      { key: 'fda-hcq-eua-2020', title: 'FDA revokes Emergency Use Authorization for hydroxychloroquine and chloroquine (15 June 2020)', url: 'https://www.fda.gov/emergency-preparedness-and-response/coronavirus-disease-2019-covid-19', doc_type: 'page', published_date: '2020-06-15', notes: 'EUA revoked after concluding benefits no longer outweigh risks for COVID-19 emergency use. Link points to FDA COVID-19 emergency page.' },
      { key: 'fda-ivermectin', title: 'FDA: Why You Should Not Use Ivermectin to Treat or Prevent COVID-19', url: 'https://www.fda.gov/animal-veterinary/product-safety-information/ivermectin-and-covid-19', doc_type: 'page', published_date: '2021-03-05', notes: 'Safety communication; large doses of ivermectin are dangerous; not approved for COVID-19.' },
      { key: 'fda-ephedra-2004', title: 'Final rule: dietary supplements containing ephedrine alkaloids adulterated (2004)', url: 'https://www.fda.gov/food/dietary-supplement-products-ingredients', doc_type: 'page', published_date: '2004-02-06', notes: 'Prohibits sale of dietary supplements containing ephedrine alkaloids in the US; link points to FDA dietary supplements section.' },
      { key: 'fda-dmaa', title: 'FDA actions on DMAA (1,3-dimethylamylamine) in dietary supplements (2012–2013 warning letters)', url: 'https://www.fda.gov/food/dietary-supplement-products-ingredients', doc_type: 'page', published_date: '2013-04-11', notes: 'FDA warned companies marketing DMAA products; DMAA products treated as adulterated/unapproved.' },
      { key: 'fda-sibutramine-2010', title: 'FDA recommends against continued use of Meridia (sibutramine) (October 2010)', url: 'https://www.fda.gov/drugs/drug-safety-and-availability', doc_type: 'page', published_date: '2010-10-08', notes: 'Abbott agreed to voluntarily withdraw sibutramine from the US market after SCOUT trial cardiovascular risk.' },
      { key: 'fda-ppa-2005', title: 'FDA final order removing phenylpropanolamine (PPA) from OTC cough-cold and weight-control products (2005)', url: 'https://www.fda.gov/drugs/drug-safety-and-availability', doc_type: 'page', published_date: '2005-04-04', notes: 'Hemorrhagic stroke risk; PPA no longer permitted in OTC drug products in the US.' },
      { key: 'fda-apap-2011', title: 'FDA drug safety communication: limit combination prescription products to 325 mg acetaminophen per tablet (2011)', url: 'https://www.fda.gov/drugs/drug-safety-and-availability', doc_type: 'page', published_date: '2011-01-13', notes: 'Hepatotoxicity risk; boxed warning on prescription combination acetaminophen products.' },
      { key: 'fda-codeine-2017', title: 'FDA restricts prescription codeine and tramadol medicines in children (2017)', url: 'https://www.fda.gov/drugs/drug-safety-and-availability', doc_type: 'page', published_date: '2017-04-20', notes: 'Boxed warning; codeine contraindicated <12 years (and post-tonsillectomy in <18); caution in adolescents 12–18.' },
    ],
  },
  {
    register_code: 'S9', title: 'EU RASFF — Rapid Alert System for Food and Feed', publisher: 'European Commission', jurisdiction: 'EU',
    source_type: 'regulator', url: 'https://food.ec.europa.eu/safety/rasff_en', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'EU reuse policy with attribution', update_frequency: 'Live portal', documents: [],
  },
  {
    register_code: 'S10', title: 'EUR-Lex — EU law (food additives, cosmetics, REACH)', publisher: 'European Union', jurisdiction: 'EU',
    source_type: 'gazette', url: 'https://eur-lex.europa.eu/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'EU law reuse policy', update_frequency: 'Event-driven',
    documents: [
      { key: 'eu-2022-63', title: 'Commission Regulation (EU) 2022/63 of 14 January 2022 — withdrawal of authorisation of titanium dioxide (E171) as a food additive', url: 'https://eur-lex.europa.eu/eli/reg/2022/63/oj', doc_type: 'pdf', published_date: '2022-01-25', notes: 'Amends Annex II of Reg (EC) 1333/2008; E171 no longer permitted as a food additive in the EU (applicable from 7 August 2022, with a sell-through transition).' },
      { key: 'eu-cos-1223', title: 'Regulation (EC) No 1223/2009 on cosmetic products (consolidated)', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32009R1223', doc_type: 'page', published_date: '2009-11-30', notes: 'Annex II (prohibited substances, incl. hydroquinone) and Annex III (restricted substances, incl. p-phenylenediamine 2% for hair dyes with warnings).' },
      { key: 'eu-reach-d5', title: 'REACH Annex XVII entries restricting cyclic siloxanes D4, D5 (wash-off cosmetics, 2018) and D4/D5/D6 (further restrictions adopted 2024)', url: 'https://eur-lex.europa.eu/', doc_type: 'page', published_date: '2024-04-05', notes: 'D4/D5 limited to 0.1% in wash-off cosmetic products since 2018; a 2024 REACH restriction extends scrutiny to D6 and further uses. Verify consolidated entry before publication.' },
    ],
  },
  {
    register_code: 'S11', title: 'EMA — referrals, opinions and withdrawals', publisher: 'European Medicines Agency', jurisdiction: 'EU',
    source_type: 'regulator', url: 'https://www.ema.europa.eu/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'EMA reuse policy with attribution', update_frequency: 'Event-driven',
    documents: [
      { key: 'ema-ranitidine', title: 'EMA referral on ranitidine-containing medicines (Article 31) — NDMA impurity (2019–2020)', url: 'https://www.ema.europa.eu/en/medicines/human/referrals/ranitidine', doc_type: 'page', published_date: '2020-04-30', notes: 'EMA recommended measures to limit NDMA in ranitidine medicines; many EU member states suspended products pending testing.' },
      { key: 'ema-sibutramine', title: 'EMA referral conclusion on sibutramine (2010) — suspension of marketing authorisations', url: 'https://www.ema.europa.eu/en/medicines/human/referrals/sibutramine', doc_type: 'page', published_date: '2010-01-21', notes: 'SCOUT trial: increased cardiovascular events; EU-wide suspension (confirmed by CHMP January 2010).' },
      { key: 'ema-rosiglitazone', title: 'EMA referral on rosiglitazone (Avandia) — suspension (2010) and re-authorisation with restrictions (2013)', url: 'https://www.ema.europa.eu/en/medicines/human/referrals/rosiglitazone', doc_type: 'page', published_date: '2013-03-01', notes: 'Demonstrates how a restriction can be revised when evidence changes — status recorded as superseded/resolved.' },
      { key: 'ema-codeine-2015', title: 'EMA/PRAC review of codeine-containing medicines in children (2015)', url: 'https://www.ema.europa.eu/en/medicines/human/referrals/codeine', doc_type: 'page', published_date: '2015-04-24', notes: 'Codeine contraindicated in children below 12 years for cough and cold; not recommended in adolescents 12–18 with compromised CYP2D6 metabolism after tonsillectomy/adenoidectomy.' },
    ],
  },
  {
    register_code: 'S12', title: 'WHO / IARC / JECFA assessments', publisher: 'WHO, IARC', jurisdiction: 'GLOBAL',
    source_type: 'scientific', url: 'https://www.who.int/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'WHO terms; citation required', update_frequency: 'Event-driven',
    documents: [
      { key: 'who-aspartame-2023', title: 'WHO/IARC: Aspartame hazard and risk assessment results released (14 July 2023)', url: 'https://www.who.int/news/item/14-07-2023-aspartame-hazard-and-risk-assessment-results-released', doc_type: 'page', published_date: '2023-07-14', notes: 'IARC classified aspartame as possibly carcinogenic to humans (Group 2B); JECFA reaffirmed acceptable daily intake of 0–40 mg/kg body weight.' },
      { key: 'iarc-eto', title: 'IARC Monographs — ethylene oxide classified carcinogenic to humans (Group 1)', url: 'https://monographs.iarc.who.int/', doc_type: 'page', published_date: '1994-01-01', notes: 'IARC Monographs Volume 60 (1994); classification unchanged in later re-evaluations.' },
      { key: 'minamata-mercury', title: 'Minamata Convention on Mercury — Annex A: phase-out of certain mercury-added products, incl. cosmetics >1 ppm mercury', url: 'https://minamataconvention.org/en', doc_type: 'page', published_date: '2017-08-16', notes: 'Parties must not manufacture or trade specified mercury-added cosmetics after the phase-out date (with limited exemptions).' },
    ],
  },
  {
    register_code: 'S13', title: 'Spices Board of India — directives', publisher: 'Spices Board', jurisdiction: 'IN',
    source_type: 'regulator', url: 'https://www.indianspices.com/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Government work', update_frequency: 'Event-driven',
    documents: [
      { key: 'spices-eto-2024', title: 'Mandatory ethylene oxide testing of spice consignments exported to Singapore and Hong Kong (April 2024)', url: 'https://www.indianspices.com/', doc_type: 'page', published_date: '2024-04-23', notes: 'Quality-control measure in response to SFA/CFS recalls; applies to export consignments.' },
    ],
  },
  {
    register_code: 'S14', title: 'Hong Kong CFS & Singapore SFA actions on Indian spice mixes (April 2024), with national press record', publisher: 'CFS (HK), SFA (SG); IANS/Mid-day record', jurisdiction: 'HK / SG',
    source_type: 'press', url: 'https://www.cfs.gov.hk/', published_date: '2024-04-05', retrieved_date: '2026-11-27',
    license_notes: 'Press report citing official CFS/SFA releases; official releases are the primary record', update_frequency: 'Event-driven',
    documents: [
      { key: 'press-eto-2024', title: 'HK, Singapore food regulators flag ethylene oxide in certain MDH, Everest spices (April 2024)', url: 'https://www.mid-day.com/lifestyle/food/article/hk-singapore-food-regulators-red-flag-cancer-causing-ingredient-in-certain-mdh-everest-spices-23345233', doc_type: 'page', published_date: '2024-04-20', notes: 'CFS (5 Apr 2024) named three MDH products + Everest Fish Curry Masala; SFA directed recall of Everest Fish Curry Masala (18 Apr 2024). FSSAI testing (May 2024) found no ETO in Indian samples.' },
    ],
  },
  {
    register_code: 'S15', title: 'Ministry of AYUSH — advisories and licensing', publisher: 'Ministry of AYUSH', jurisdiction: 'IN',
    source_type: 'regulator', url: 'https://ayush.gov.in/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Government work', update_frequency: 'Event-driven',
    documents: [
      { key: 'ayush-coronil-2020', title: 'AYUSH Ministry show-cause/clarification on Coronil claims (2020); Supreme Court proceedings on misleading advertisements (2024)', url: 'https://ayush.gov.in/', doc_type: 'page', published_date: '2020-02-21', notes: 'Coronil was licensed as an immunity-supporting Ayurvedic composition, not a COVID-19 cure; Supreme Court of India restrained misleading cure claims (2024). Court record via Supreme Court of India.' },
    ],
  },
  {
    register_code: 'S16', title: 'NIH National Center for Complementary and Integrative Health (NCCIH) — Ayurvedic medicine fact sheet', publisher: 'NIH (US)', jurisdiction: 'GLOBAL',
    source_type: 'scientific', url: 'https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'US Government work (public domain)', update_frequency: 'Periodic',
    documents: [
      { key: 'nccih-heavy-metals', title: 'NCCIH: Ayurvedic medicine — some preparations may contain lead, mercury, arsenic (fact sheet)', url: 'https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth', doc_type: 'page', published_date: null, notes: 'NIH-funded studies have found heavy metals in some Ayurvedic products sold internationally.' },
    ],
  },
  {
    register_code: 'S17', title: 'EFSA scientific opinions', publisher: 'European Food Safety Authority', jurisdiction: 'EU',
    source_type: 'scientific', url: 'https://www.efsa.europa.eu/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'EFSA reuse policy with attribution', update_frequency: 'Event-driven',
    documents: [
      { key: 'efsa-gte-2018', title: 'EFSA: Safety of green tea catechins (EFSA Journal, 2018)', url: 'https://www.efsa.europa.eu/en/efsajournal', doc_type: 'page', published_date: '2018-04-18', notes: 'Catechins from green tea extracts at ≥800 mg/day have been linked to raised liver enzymes; infusions considered safe at usual intakes; hepatotoxicity signals concentrated in concentrated extract supplements.' },
    ],
  },
  {
    register_code: 'S18', title: 'Manufacturer packaging and official brand pages (product identity)', publisher: 'Respective manufacturers', jurisdiction: 'IN',
    source_type: 'manufacturer', url: 'https://www.fssai.gov.in/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Facts of identity and label transcription only; fair use', update_frequency: 'Per product',
    documents: [],
  },
  {
    register_code: 'S19', title: 'Open Food Facts — open product database (barcodes, label transcriptions)', publisher: 'Open Food Facts (non-profit association)', jurisdiction: 'GLOBAL',
    source_type: 'ngo', url: 'https://world.openfoodfacts.org/', published_date: null, retrieved_date: '2026-11-27',
    license_notes: 'Open Database License (ODbL) with attribution to Open Food Facts', update_frequency: 'Continuous (community)',
    documents: [],
  },
];

export const categories = [
  { slug: 'food', name: 'Food & Beverages', description: 'Packaged foods, snacks, staples, beverages and dairy.', icon: 'utensils' },
  { slug: 'medicine', name: 'Medicines', description: 'OTC and prescription medicines and their active ingredients.', icon: 'pill' },
  { slug: 'cosmetics', name: 'Cosmetics & Personal Care', description: 'Skin care, hair care, colour cosmetics and personal hygiene.', icon: 'sparkles' },
  { slug: 'supplements', name: 'Health Supplements', description: 'Vitamins, minerals, nutraceuticals and botanical supplements.', icon: 'leaf' },
] as const;
