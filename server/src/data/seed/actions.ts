export type SeedAction = {
  key: string;
  regulator: string; // short_name
  source: string; // register_code
  source_doc?: string | null;
  event_group?: string | null;
  action_type: 'ban' | 'restriction' | 'recall' | 'withdrawal' | 'not_approved' | 'quality_alert' | 'safety_warning' | 'approval' | 'labelling_requirement' | 'advisory';
  title: string;
  summary: string;
  jurisdiction: string;
  scope_level: 'ingredient' | 'product' | 'variant' | 'batch' | 'class_effect';
  effective_date?: string | null;
  published_date?: string | null;
  status: 'active' | 'superseded' | 'resolved' | 'stayed' | 'proposed';
  affected_ingredients?: string[]; // ingredient slugs
  affected_products?: string[]; // product slugs
  evidence: {
    claim_type: string;
    claim_text: string;
    strength: 'strong' | 'moderate' | 'weak';
    notes?: string;
  }[];
};

export const actions: SeedAction[] = [
  // ── Food / ingredients ──────────────────────────────────────────────
  {
    key: 'eu-e171-ban-2022', regulator: 'EC-Food', source: 'S10', source_doc: 'eu-2022-63',
    action_type: 'ban', title: 'EU withdraws authorisation of titanium dioxide (E171) as a food additive',
    summary: 'Commission Regulation (EU) 2022/63 removed E171 (titanium dioxide) from the EU list of permitted food colours after EFSA could not rule out genotoxicity concerns. Applicable from 7 August 2022 with a sell-through transition. This is an EU food-additive ban: E171 remains permitted as a food colour in India (FSSAI) and the US (FDA), and remains widely used in cosmetics (e.g., sunscreens) worldwide.',
    jurisdiction: 'EU', scope_level: 'ingredient', effective_date: '2022-08-07', published_date: '2022-01-25', status: 'active',
    affected_ingredients: ['titanium-dioxide'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'Regulation (EU) 2022/63 withdrew the authorisation of titanium dioxide (E171) as a food additive in the European Union.', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'As of the retrieval date, FSSAI (India) and FDA (US) continue to permit titanium dioxide as a food colour within specifications; the EU ban is not an Indian ban.', strength: 'strong', notes: 'Absence-of-ban statement verified against FSSAI additive regulations and FDA colour additive list; stated with retrieval date.' },
    ],
  },
  {
    key: 'in-bromate-ban-2016', regulator: 'FSSAI', source: 'S2', source_doc: 'fssai-bromate-2016',
    action_type: 'ban', title: 'India removes potassium bromate and potassium iodate from permitted food additives',
    summary: 'FSSAI notified an amendment to the Food Safety and Standards (Food Products Standards and Food Additives) Regulations, 2011, removing potassium bromate (and potassium iodate) from the list of permitted additives (June 2016). Bakery products manufactured in India may not lawfully use potassium bromate as a flour treatment agent. It remains permitted in some other countries (e.g., the US).',
    jurisdiction: 'IN', scope_level: 'ingredient', effective_date: '2016-06-23', published_date: '2016-06-23', status: 'active',
    affected_ingredients: ['potassium-bromate'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'FSSAI removed potassium bromate from the permitted additives list in June 2016; it is banned in India for use in food.', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'Potassium bromate is not permitted in the EU or Canada either, but is not federally banned in the US.', strength: 'moderate', notes: 'Jurisdiction comparison; US status per FDA flour treatment agent provisions.' },
    ],
  },
  {
    key: 'in-transfat-cap-2021', regulator: 'FSSAI', source: 'S2', source_doc: 'fssai-transfat-2021',
    action_type: 'restriction', title: 'India caps industrially produced trans fatty acids at 2% of oils and fats',
    summary: 'FSSAI\'s 2021 amendment limits industrially produced trans fatty acids to 3% (from 1 January 2021) and 2% by weight (from 1 January 2022) in oils, fats and food products. This is a compositional limit, not a product ban: compliant products must simply fall under the cap.',
    jurisdiction: 'IN', scope_level: 'ingredient', effective_date: '2022-01-01', published_date: '2021-02-02', status: 'active',
    affected_ingredients: ['trans-fat'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'FSSAI limits industrially produced trans fat to 2% by weight in oils and fats from 1 January 2022 (3% from 1 January 2021).', strength: 'strong' },
    ],
  },
  {
    key: 'who-aspartame-2023', regulator: 'WHO', source: 'S12', source_doc: 'who-aspartame-2023',
    action_type: 'safety_warning', title: 'IARC classifies aspartame as possibly carcinogenic (Group 2B); JECFA keeps ADI at 40 mg/kg',
    summary: 'On 14 July 2023, IARC classified aspartame as "possibly carcinogenic to humans" (Group 2B). At the same time, the joint WHO/FAO expert committee (JECFA) reaffirmed the acceptable daily intake of 0–40 mg per kg of body weight per day. No regulator in our source set has banned aspartame; this is a hazard classification paired with an unchanged risk-based intake limit.',
    jurisdiction: 'GLOBAL', scope_level: 'ingredient', effective_date: '2023-07-14', published_date: '2023-07-14', status: 'active',
    affected_ingredients: ['aspartame'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'IARC classified aspartame as Group 2B (possibly carcinogenic to humans), July 2023.', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'JECFA reaffirmed the acceptable daily intake for aspartame at 0–40 mg/kg body weight/day in the same review.', strength: 'strong' },
    ],
  },
  {
    key: 'in-msg-labelling', regulator: 'FSSAI', source: 'S2', source_doc: 'fssai-msg-labelling',
    action_type: 'labelling_requirement', title: 'India requires declaration of added MSG; "No added MSG" claims are regulated',
    summary: 'Under FSSAI labelling provisions, foods with added monosodium glutamate (INS 621) must declare it, and claims such as "No added MSG" must be truthful and compliant. MSG is not banned in India, the EU or the US.',
    jurisdiction: 'IN', scope_level: 'ingredient', effective_date: '2020-01-01', published_date: '2020-01-01', status: 'active',
    affected_ingredients: ['monosodium-glutamate'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'FSSAI labelling regulations require declaration of added MSG and regulate "No added MSG" claims.', strength: 'moderate' },
    ],
  },
  {
    key: 'sg-hk-eto-spices-2024', regulator: 'SFA', source: 'S14', source_doc: 'press-eto-2024', event_group: 'eto-spices-2024',
    action_type: 'recall', title: 'Singapore recalls Everest Fish Curry Masala over ethylene oxide residue (April 2024)',
    summary: 'The Singapore Food Agency directed its importer to recall Everest Fish Curry Masala after detecting ethylene oxide "exceeding the permissible limit". Ethylene oxide is a fumigant not permitted in food in India or the EU; IARC classifies it as carcinogenic to humans (Group 1). This recall applies in Singapore only.',
    jurisdiction: 'SG', scope_level: 'product', effective_date: '2024-04-18', published_date: '2024-04-18', status: 'active',
    affected_ingredients: ['ethylene-oxide'], affected_products: ['everest-fish-curry-masala'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'SFA (Singapore) ordered recall of Everest Fish Curry Masala (18 Apr 2024) due to ethylene oxide residue above permitted limits.', strength: 'strong' },
    ],
  },
  {
    key: 'hk-eto-spices-2024', regulator: 'CFS', source: 'S14', source_doc: 'press-eto-2024', event_group: 'eto-spices-2024',
    action_type: 'quality_alert', title: 'Hong Kong CFS flags ethylene oxide in three MDH spice products (April 2024)',
    summary: 'Hong Kong\'s Centre for Food Safety (5 April 2024) instructed vendors to stop sale of MDH Madras Curry Powder, MDH Sambhar Masala and MDH Curry Powder (Mixed Masala) after detecting the pesticide ethylene oxide. Note: FSSAI laboratory testing in May 2024 found no ethylene oxide in Indian samples of MDH and Everest products, and no recall was ordered in India.',
    jurisdiction: 'HK', scope_level: 'product', effective_date: '2024-04-05', published_date: '2024-04-05', status: 'active',
    affected_ingredients: ['ethylene-oxide'],
    affected_products: ['mdh-madras-curry-powder', 'mdh-sambhar-masala', 'mdh-curry-powder'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'CFS (Hong Kong) named three MDH spice products containing ethylene oxide above limits (5 Apr 2024) and instructed vendors to remove them from sale.', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'FSSAI (India) reported that laboratory tests on MDH and Everest samples found no ethylene oxide (May 2024); no Indian recall or ban was issued.', strength: 'moderate', notes: 'FSSAI statement reported in national press; 28 accredited lab reports referenced. Stored as jurisdiction-scope contrast evidence.' },
    ],
  },
  {
    key: 'in-stevia-approved', regulator: 'FSSAI', source: 'S2', source_doc: null,
    action_type: 'approval', title: 'Steviol glycosides permitted as a sweetener in India within specifications',
    summary: 'FSSAI permits steviol glycosides (INS 960) as a high-intensity sweetener subject to purity specifications and maximum use levels in specified categories. The EU and US also permit it. This record exists to show that "no alert" and "approved within limits" are different things.',
    jurisdiction: 'IN', scope_level: 'ingredient', effective_date: '2015-01-01', published_date: '2015-01-01', status: 'active',
    affected_ingredients: ['steviol-glycosides'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'Steviol glycosides are permitted sweeteners in India (FSSAI), the EU and the US within specified limits.', strength: 'moderate' },
    ],
  },

  {
    key: 'in-maggi-2015', regulator: 'FSSAI', source: 'S1', source_doc: null, event_group: 'maggi-2015',
    action_type: 'ban', title: 'Maggi Noodles — FSSAI ban (June 2015) set aside by Bombay High Court (August 2015)',
    summary: 'In June 2015 FSSAI ordered Maggi 2-Minute Noodles off shelves, citing alleged lead content above permissible limits and labelling issues around MSG. Nestlé challenged the order; in August 2015 the Bombay High Court set aside the ban after re-testing at accredited laboratories found lead within limits, and Maggi returned to market. TruthScan records this as a RESOLVED historic action: it describes a 2015 event, not the current status of the product.',
    jurisdiction: 'IN', scope_level: 'product', effective_date: '2015-06-05', published_date: '2015-06-05', status: 'resolved',
    affected_products: ['maggi-2-minute-noodles'], affected_ingredients: ['monosodium-glutamate'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'FSSAI ordered recall/ban of Maggi noodles in June 2015 over alleged excess lead and MSG labelling issues.', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'Bombay High Court set aside the ban in August 2015 after re-tests found lead within permissible limits; product relaunched subsequently.', strength: 'strong', notes: 'Court judgment (Mumbai, Aug 2015). Status recorded as "resolved" — this is a historic 2015 event only.' },
    ],
  },

  // ── Medicines ───────────────────────────────────────────────────────
  {
    key: 'us-ranitidine-removal-2020', regulator: 'US FDA', source: 'S8', source_doc: 'fda-ranitidine-2020', event_group: 'ranitidine-ndma',
    action_type: 'withdrawal', title: 'US FDA requests removal of all ranitidine products (Zantac) from the US market',
    summary: 'On 1 April 2020 the US FDA asked manufacturers to withdraw all prescription and over-the-counter ranitidine products from the US market because of NDMA (a probable human carcinogen) that can form in the product over time, especially at higher storage temperatures. This is a US market action; it is NOT an Indian ban.',
    jurisdiction: 'US', scope_level: 'ingredient', effective_date: '2020-04-01', published_date: '2020-04-01', status: 'active',
    affected_ingredients: ['ranitidine'], affected_products: ['zantac'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA requested removal of all ranitidine products from the US market on 1 April 2020 due to NDMA impurity concerns.', strength: 'strong' },
    ],
  },
  {
    key: 'eu-ranitidine-ndma-2020', regulator: 'EMA', source: 'S11', source_doc: 'ema-ranitidine', event_group: 'ranitidine-ndma',
    action_type: 'restriction', title: 'EU applies strict NDMA limits to ranitidine medicines; several member states suspend products',
    summary: 'Following an EU-wide Article 31 referral (2019–2020), EMA recommended measures to limit NDMA in ranitidine medicines; several member states suspended individual products pending testing. Individual EU actions vary by product and batch.',
    jurisdiction: 'EU', scope_level: 'class_effect', effective_date: '2020-04-30', published_date: '2020-04-30', status: 'active',
    affected_ingredients: ['ranitidine'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'EMA\'s ranitidine referral (2019–2020) addressed NDMA impurity; measures to limit NDMA were recommended for the class.', strength: 'strong' },
    ],
  },
  {
    key: 'in-ranitidine-not-banned', regulator: 'MoHFW', source: 'S6', source_doc: 'mohfw-ranitidine-2024', event_group: 'ranitidine-ndma',
    action_type: 'advisory', title: 'India: no proposal to prohibit ranitidine — CDSCO testing and manufacturer verification in force',
    summary: 'In a December 2024 written reply to Parliament, the Minister of State for Health stated there is "no proposal to prohibit the manufacture, distribution and sale of Ranitidine in the country". CDSCO has been drawing samples for NDMA testing and instructing manufacturers to verify their products. In April 2025 the Drug Technical Advisory Board (DTAB) recommended an ICMR study into NDMA health risks from ranitidine. Users should not stop prescribed medication on the basis of foreign actions alone — consult a doctor or pharmacist.',
    jurisdiction: 'IN', scope_level: 'ingredient', effective_date: '2024-12-17', published_date: '2024-12-17', status: 'active',
    affected_ingredients: ['ranitidine'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'Government of India (MoHFW, Dec 2024): no proposal to prohibit ranitidine; CDSCO continues NDMA testing and manufacturer instructions.', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'DTAB (Apr 2025) recommended ICMR conduct a comprehensive study of NDMA health risks from ranitidine and an expert panel be formed.', strength: 'moderate', notes: 'Reported by The South First, 8 May 2025; official minutes to be linked when published by CDSCO.' },
    ],
  },
  {
    key: 'us-valsartan-recalls-2018', regulator: 'US FDA', source: 'S7', source_doc: 'openfda-drug-enf', event_group: 'valsartan-nitrosamines',
    action_type: 'recall', title: 'Valsartan recalls (US) — NDMA/NDEA nitrosamine impurities, from July 2018',
    summary: 'From 13 July 2018, US FDA oversaw a series of valsartan recalls after NDMA — and later NDEA — were found in API manufactured by Zhejiang Huahai Pharmaceutical. Multiple firms recalled specific batches; EMA ran a parallel EU review and later extended the scrutiny to the whole sartan class (losartan, irbesartan) with new manufacturing requirements. Scope is batch- and supplier-specific: not every valsartan product was affected.',
    jurisdiction: 'US', scope_level: 'class_effect', effective_date: '2018-07-13', published_date: '2018-07-13', status: 'active',
    affected_ingredients: ['valsartan'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA coordinated valsartan recalls from July 2018 onward due to NDMA/NDEA impurities in API from one manufacturer.', strength: 'strong', notes: 'Multiple per-firm recall records in openFDA belong to one contamination event and must not be counted as independent findings (event_group: valsartan-nitrosamines).' },
    ],
  },
  {
    key: 'in-diclofenac-vet-2006', regulator: 'CDSCO', source: 'S5', source_doc: null,
    action_type: 'restriction', title: 'India restricts veterinary diclofenac (2006; multi-dose vials further restricted 2023) — human use unaffected',
    summary: 'India prohibited the veterinary use of diclofenac after the catastrophic decline of Gyps vultures linked to diclofenac residues in cattle carcasses; in 2023 the sale of large multi-dose veterinary vials was further restricted to close loopholes. Human diclofenac formulations remain approved and are unaffected by these actions.',
    jurisdiction: 'IN', scope_level: 'class_effect', effective_date: '2006-05-04', published_date: '2006-05-04', status: 'active',
    affected_ingredients: ['diclofenac-vet'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'India restricted veterinary diclofenac use from 2006 and tightened rules on multi-dose veterinary vials in 2023; human formulations remain approved.', strength: 'moderate', notes: 'Scope distinction (veterinary vs human) is the key consumer-facing fact.' },
    ],
  },
  {
    key: 'in-rofecoxib-banned', regulator: 'CDSCO', source: 'S4', source_doc: 'cdsco-banneddrugs',
    action_type: 'withdrawal', title: 'Rofecoxib (Vioxx) — worldwide withdrawal (2004) and prohibition in India',
    summary: 'Merck voluntarily withdrew rofecoxib worldwide on 30 September 2004 after the APPROVE trial showed increased cardiovascular risk. Rofecoxib appears in CDSCO\'s list of drugs prohibited for manufacture and sale in India (gazette notification, December 2004). It has no lawful market in India.',
    jurisdiction: 'IN', scope_level: 'ingredient', effective_date: '2004-12-31', published_date: '2004-12-31', status: 'active',
    affected_ingredients: ['rofecoxib'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'Rofecoxib is listed in CDSCO\'s consolidated banned drugs list (prohibited from manufacture and sale in India).', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'Rofecoxib was voluntarily withdrawn worldwide by its manufacturer on 30 September 2004 due to cardiovascular risk (APPROVE trial).', strength: 'strong' },
    ],
  },
  {
    key: 'eu-sibutramine-2010', regulator: 'EMA', source: 'S11', source_doc: 'ema-sibutramine',
    action_type: 'withdrawal', title: 'EU suspends sibutramine (Jan 2010); US market withdrawal (Oct 2010); prohibited in India',
    summary: 'The SCOUT trial showed sibutramine increased cardiovascular events in high-risk patients. The EU suspended marketing authorisations in January 2010; the US withdrawal followed in October 2010; sibutramine appears in CDSCO\'s prohibited drugs list. Slimming products secretly containing sibutramine are a recurring adulteration problem.',
    jurisdiction: 'EU', scope_level: 'ingredient', effective_date: '2010-01-21', published_date: '2010-01-21', status: 'active',
    affected_ingredients: ['sibutramine'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'EU-wide suspension of sibutramine marketing authorisations (CHMP, 21 January 2010) following SCOUT trial cardiovascular risk.', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'US withdrawal from market October 2010 (FDA/Abbott); sibutramine prohibited in India per CDSCO banned drugs list.', strength: 'strong' },
    ],
  },
  {
    key: 'eu-rosiglitazone-cycle', regulator: 'EMA', source: 'S11', source_doc: 'ema-rosiglitazone',
    action_type: 'restriction', title: 'Rosiglitazone — EU suspension (2010) reversed to restricted re-authorisation (2013)',
    summary: 'The EU suspended rosiglitazone-containing medicines in 2010 over cardiovascular risk signals; after a major re-analysis of trial data, the EU lifted the suspension in 2013 and re-authorised the medicine with restrictions on eligible patients. The US used a restricted-access programme. This record demonstrates that regulatory status can genuinely change as evidence is re-evaluated.',
    jurisdiction: 'EU', scope_level: 'ingredient', effective_date: '2010-09-23', published_date: '2010-09-23', status: 'superseded',
    affected_ingredients: ['rosiglitazone'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'EU suspended rosiglitazone products in 2010 and re-authorised them with restrictions in 2013 after re-analysis of evidence.', strength: 'strong', notes: 'Record status is "superseded" to model real regulatory revision.' },
    ],
  },
  {
    key: 'eu-codeine-peds-2015', regulator: 'EMA', source: 'S11', source_doc: 'ema-codeine-2015', event_group: 'codeine-pediatric',
    action_type: 'restriction', title: 'Codeine contraindicated in children under 12 for cough/cold (EU, 2015)',
    summary: 'EMA\'s 2015 review concluded that codeine must not be used for cough and cold in children below 12 years and is not recommended in adolescents 12–18 with compromised CYP2D6 metabolism after tonsillectomy/adenoidectomy. Codeine is converted to morphine unpredictably in children (ultra-rapid metabolisers).',
    jurisdiction: 'EU', scope_level: 'class_effect', effective_date: '2015-04-24', published_date: '2015-04-24', status: 'active',
    affected_ingredients: ['codeine'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'EMA (2015): codeine contraindicated below 12 years for cough and cold; restricted in adolescents after airway surgery.', strength: 'strong' },
    ],
  },
  {
    key: 'us-codeine-peds-2017', regulator: 'US FDA', source: 'S8', source_doc: 'fda-codeine-2017', event_group: 'codeine-pediatric',
    action_type: 'restriction', title: 'FDA boxed warning — codeine contraindicated in children under 12 (2017)',
    summary: 'The US FDA restricted prescription codeine (and tramadol) in children: codeine is contraindicated below age 12 and not recommended in adolescents 12–18; boxed warnings added. Same underlying safety concern as the EU action (codeine-pediatric event group) — do not double-count.',
    jurisdiction: 'US', scope_level: 'class_effect', effective_date: '2017-04-20', published_date: '2017-04-20', status: 'active',
    affected_ingredients: ['codeine'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA (2017): boxed warning added; codeine contraindicated in children under 12 for all indications.', strength: 'strong', notes: 'Same event group as EMA 2015 action — single safety issue, two jurisdictions.' },
    ],
  },
  {
    key: 'us-hcq-eua-revoked', regulator: 'US FDA', source: 'S8', source_doc: 'fda-hcq-eua-2020',
    action_type: 'safety_warning', title: 'FDA revokes hydroxychloroquine/chloroquine Emergency Use Authorization for COVID-19 (June 2020)',
    summary: 'The FDA revoked the EUA that had allowed hydroxychloroquine and chloroquine from the Strategic National Stockpile to be used for certain hospitalised COVID-19 patients, concluding the benefits no longer outweighed the risks (including heart-rhythm problems) for that use. Hydroxychloroquine remains an approved medicine for malaria, lupus and rheumatoid arthritis; it is not an approved COVID-19 treatment.',
    jurisdiction: 'US', scope_level: 'class_effect', effective_date: '2020-06-15', published_date: '2020-06-15', status: 'active',
    affected_ingredients: ['hydroxychloroquine'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA revoked the hydroxychloroquine/chloroquine COVID-19 EUA on 15 June 2020.', strength: 'strong' },
    ],
  },
  {
    key: 'us-ivermectin-covid', regulator: 'US FDA', source: 'S8', source_doc: 'fda-ivermectin',
    action_type: 'safety_warning', title: 'FDA warns against ivermectin use for COVID-19 (not approved; veterinary doses dangerous)',
    summary: 'The FDA has explicitly warned that ivermectin is not approved for COVID-19 and that taking large doses — including veterinary formulations — is dangerous. Ivermectin remains an approved antiparasitic medicine for humans at prescription doses.',
    jurisdiction: 'US', scope_level: 'class_effect', effective_date: '2021-03-05', published_date: '2021-03-05', status: 'active',
    affected_ingredients: ['ivermectin'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA safety communication: ivermectin is not approved to treat or prevent COVID-19; overdose cases reported with self-medication.', strength: 'strong' },
    ],
  },
  {
    key: 'us-apap-325-2011', regulator: 'US FDA', source: 'S8', source_doc: 'fda-apap-2011',
    action_type: 'restriction', title: 'FDA limits combination prescription acetaminophen products to 325 mg per tablet (2011)',
    summary: 'Because of severe liver injury risk from overdose — often inadvertent doubling-up of combination products — the FDA limited prescription combination acetaminophen products to 325 mg per dosage unit and required boxed warnings. Standard single-ingredient paracetamol at label doses remains widely used; the concern is cumulative dose and liver toxicity.',
    jurisdiction: 'US', scope_level: 'class_effect', effective_date: '2011-01-13', published_date: '2011-01-13', status: 'active',
    affected_ingredients: ['paracetamol'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA (2011): combination Rx acetaminophen products limited to 325 mg per tablet; hepatotoxicity boxed warnings strengthened.', strength: 'strong' },
    ],
  },
  {
    key: 'us-ppa-removed-2005', regulator: 'US FDA', source: 'S8', source_doc: 'fda-ppa-2005',
    action_type: 'not_approved', title: 'PPA removed from US OTC cough-cold and weight-control products (2005)',
    summary: 'The FDA issued a final order removing phenylpropanolamine (PPA) from generally recognised as safe/effective status in OTC drug products after evidence of hemorrhagic stroke risk. PPA-containing medicines are prohibited in the EU as well.',
    jurisdiction: 'US', scope_level: 'ingredient', effective_date: '2005-04-04', published_date: '2005-04-04', status: 'active',
    affected_ingredients: ['phenylpropanolamine'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA final order (2005): PPA no longer permitted in OTC cough, cold and weight-control drug products.', strength: 'strong' },
    ],
  },

  // ── Cosmetics ───────────────────────────────────────────────────────
  {
    key: 'us-formaldehyde-proposed-2024', regulator: 'US FDA', source: 'S8', source_doc: 'fda-formaldehyde-2024',
    action_type: 'restriction', title: 'FDA proposes ban on formaldehyde in hair smoothing/straightening products (2024)',
    summary: 'The FDA published a proposed rule in 2024 that would ban formaldehyde and formaldehyde-releasing chemicals in hair smoothing and straightening products, citing cancer risk (formaldehyde is IARC Group 1) and respiratory effects. As of the retrieval date this is a PROPOSED rule — not yet a final ban. The EU already limits formaldehyde in cosmetics (0.2% free formaldehyde; nail hardeners exempted to 5%).',
    jurisdiction: 'US', scope_level: 'ingredient', effective_date: '2024-04-09', published_date: '2024-04-09', status: 'proposed',
    affected_ingredients: ['formaldehyde'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA proposed (not final) a ban on formaldehyde in hair smoothing products, April 2024.', strength: 'strong', notes: 'Status is "proposed" — the UI must label it as such; it is not yet binding US law.' },
    ],
  },
  {
    key: 'eu-hydroquinone-ban', regulator: 'EC-Food', source: 'S10', source_doc: 'eu-cos-1223',
    action_type: 'ban', title: 'Hydroquinone prohibited in EU cosmetics (Annex II, Reg 1223/2009)',
    summary: 'Hydroquinone is listed in Annex II (prohibited substances) of the EU Cosmetics Regulation, with a narrow exemption in Annex III for use in artificial nail systems by professionals. In the US, hydroquinone is not permitted in OTC skin-lightening drug products (prescription products exist). Long unsupervised use can cause ochronosis.',
    jurisdiction: 'EU', scope_level: 'ingredient', effective_date: '2009-11-30', published_date: '2009-11-30', status: 'active',
    affected_ingredients: ['hydroquinone'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'EU Cosmetics Regulation 1223/2009 Annex II prohibits hydroquinone in cosmetic products (narrow professional nail-system exemption).', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'US FDA: hydroquinone is not approved for OTC skin-lightening use (prescription only).', strength: 'moderate' },
    ],
  },
  {
    key: 'minamata-mercury-cosmetics', regulator: 'Minamata', source: 'S12', source_doc: 'minamata-mercury',
    action_type: 'restriction', title: 'Minamata Convention: phase-out of mercury-added cosmetics above 1 ppm',
    summary: 'The Minamata Convention on Mercury (in force since 2017; India is a Party) requires the phase-out of manufacture and trade of cosmetics, skin-lightening creams and soaps with mercury content above 1 ppm (with limited exemptions). EU cosmetics law independently bans mercury compounds (Annex II). Illicit skin-lightening creams remain a real, recurring enforcement issue.',
    jurisdiction: 'GLOBAL', scope_level: 'ingredient', effective_date: '2017-08-16', published_date: '2017-08-16', status: 'active',
    affected_ingredients: ['mercury-cosmetics'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'Minamata Convention Annex A: mercury-added cosmetics (>1 ppm) are to be phased out by Parties.', strength: 'strong' },
    ],
  },
  {
    key: 'eu-ppd-restricted', regulator: 'EC-Food', source: 'S10', source_doc: 'eu-cos-1223',
    action_type: 'restriction', title: 'PPD restricted to 2% in EU oxidative hair dyes with mandatory warnings',
    summary: 'Under Annex III of the EU Cosmetics Regulation, p-phenylenediamine may be used in hair dyes up to 2% (after mixing), with mandated label warnings including an allergy alert and skin-test advice. PPD is one of the most common cosmetic contact allergens.',
    jurisdiction: 'EU', scope_level: 'ingredient', effective_date: '2009-11-30', published_date: '2009-11-30', status: 'active',
    affected_ingredients: ['ppd'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'EU Cosmetics Regulation Annex III restricts PPD to 2% in hair dyes with specific warnings.', strength: 'strong' },
    ],
  },
  {
    key: 'us-triclosan-wash-2016', regulator: 'US FDA', source: 'S8', source_doc: 'fda-antiseptic-2016',
    action_type: 'restriction', title: 'Triclosan no longer permitted in US consumer antiseptic wash products (2016 rule)',
    summary: 'The FDA\'s 2016 final rule removed triclosan (and 18 other active ingredients, including triclocarban) from the list of permitted actives in OTC consumer antiseptic wash products, after manufacturers failed to demonstrate they are safe and more effective than plain soap and water. The rule covers wash products; other uses (e.g., toothpaste) have separate provisions. EU cosmetics law allows triclosan at low limits (0.3% rinse-off; 0.2% toothpaste).',
    jurisdiction: 'US', scope_level: 'ingredient', effective_date: '2016-09-02', published_date: '2016-09-02', status: 'active',
    affected_ingredients: ['triclosan'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA 2016 final rule: triclosan not permitted in OTC consumer antiseptic wash products.', strength: 'strong' },
      { claim_type: 'regulatory_action', claim_text: 'EU: triclosan permitted in cosmetics within low concentration limits (0.3% rinse-off; 0.2% toothpaste).', strength: 'moderate' },
    ],
  },
  {
    key: 'eu-d5-washoff-2018', regulator: 'EC-Food', source: 'S10', source_doc: 'eu-reach-d5',
    action_type: 'restriction', title: 'EU REACH restricts D4/D5 siloxanes in wash-off cosmetics (2018); D6 and further uses restricted 2024',
    summary: 'Under REACH, D4 (cyclotetrasiloxane) and D5 (decamethylcyclopentasiloxane) are limited to 0.1% in wash-off cosmetic products since 2018 due to very persistent, bioaccumulative environmental properties; a 2024 REACH restriction extends the approach to D6 and further uses. The concern is environmental persistence rather than acute user toxicity.',
    jurisdiction: 'EU', scope_level: 'ingredient', effective_date: '2018-01-31', published_date: '2018-01-31', status: 'active',
    affected_ingredients: ['d5-cyclosiloxane'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'REACH Annex XVII limits D4/D5 to 0.1% in wash-off cosmetics (2018); 2024 restriction extends scrutiny to D6/further uses.', strength: 'moderate', notes: 'Verify consolidated Annex XVII entry before external publication.' },
    ],
  },

  // ── Supplements ─────────────────────────────────────────────────────
  {
    key: 'us-ephedra-ban-2004', regulator: 'US FDA', source: 'S8', source_doc: 'fda-ephedra-2004',
    action_type: 'ban', title: 'Dietary supplements containing ephedrine alkaloids prohibited in the US (2004)',
    summary: 'The FDA\'s 2004 final rule declared dietary supplements containing ephedrine alkaloids adulterated — effectively banning their sale in the US — after evidence of cardiovascular and neurological risk at supplement doses. This is one of the very few outright supplement ingredient bans in the US.',
    jurisdiction: 'US', scope_level: 'ingredient', effective_date: '2004-04-12', published_date: '2004-02-06', status: 'active',
    affected_ingredients: ['ephedrine-alkaloids'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA final rule (2004): supplements containing ephedrine alkaloids are adulterated and may not be sold.', strength: 'strong' },
    ],
  },
  {
    key: 'us-dmaa-warnings-2013', regulator: 'US FDA', source: 'S8', source_doc: 'fda-dmaa',
    action_type: 'safety_warning', title: 'FDA warning letters on DMAA supplements (2012–2013) — treated as adulterated',
    summary: 'The FDA warned companies marketing DMAA-containing "pre-workout" and slimming supplements, citing cardiovascular adverse events (elevated blood pressure, heart attacks, strokes); DMAA supplements are treated as adulterated/unapproved in the US.',
    jurisdiction: 'US', scope_level: 'ingredient', effective_date: '2013-04-11', published_date: '2013-04-11', status: 'active',
    affected_ingredients: ['dmaa'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'US FDA issued warning letters over DMAA supplements (2012–2013); products treated as adulterated.', strength: 'strong' },
    ],
  },
  {
    key: 'efsa-gte-2018', regulator: 'EFSA', source: 'S17', source_doc: 'efsa-gte-2018',
    action_type: 'safety_warning', title: 'EFSA (2018): green tea extract catechins ≥800 mg/day linked to raised liver enzymes',
    summary: 'EFSA concluded that catechins from green tea extracts at intakes of 800 mg/day or more have been associated with elevated liver enzymes, while green tea infusions at normal consumption levels are not a concern. Hepatotoxicity case signals concentrate in high-dose extract supplements.',
    jurisdiction: 'EU', scope_level: 'ingredient', effective_date: '2018-04-18', published_date: '2018-04-18', status: 'active',
    affected_ingredients: ['green-tea-extract'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'EFSA 2018 opinion: green tea extract catechins at ≥800 mg/day linked to raised liver enzymes; infusions safe at usual intakes.', strength: 'strong' },
    ],
  },
  {
    key: 'nccih-ayurveda-metals', regulator: 'WHO', source: 'S16', source_doc: 'nccih-heavy-metals',
    action_type: 'quality_alert', title: 'NIH/NCCIH: some Ayurvedic preparations may contain lead, mercury or arsenic',
    summary: 'The US National Institutes of Health (NCCIH) warns that some Ayurvedic preparations — particularly metal-based bhasmas and imported remedies — have been found to contain lead, mercury or arsenic. This is an evidence-based caution about a product class, not a ban on Ayurveda; licensed products with batch testing carry lower risk.',
    jurisdiction: 'GLOBAL', scope_level: 'class_effect', effective_date: '2008-08-27', published_date: '2008-08-27', status: 'active',
    affected_ingredients: ['lead'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'NIH/NCCIH fact sheet: some Ayurvedic medicines contain heavy metals (lead, mercury, arsenic); JAMA 2008 study found metal content in ~20% of US- and India-manufactured products sampled.', strength: 'moderate', notes: 'Class-level caution; applies to unregulated/undocumented products especially.' },
    ],
  },
  {
    key: 'ayush-coronil-2020', regulator: 'AYUSH', source: 'S15', source_doc: 'ayush-coronil-2020',
    action_type: 'advisory', title: 'Coronil — licensed as an Ayurvedic immunity supporter, not a COVID-19 cure; cure claims restrained (2020–2024)',
    summary: 'Patanjali\'s Coronil was licensed by AYUSH authorities as an Ayurvedic immunity-supporting formulation; claims that it was a "COVID-19 cure" drew a ministry show-cause (2020) and Supreme Court orders restraining misleading advertisements (2024). Regulatory takeaway: a licence to sell is not an approval of cure claims.',
    jurisdiction: 'IN', scope_level: 'product', effective_date: '2020-02-21', published_date: '2020-02-21', status: 'active',
    affected_products: ['coronil'],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'AYUSH Ministry (2020) and Supreme Court of India (2024) acted over misleading COVID-19 cure claims for Coronil; the product\'s licence is for an Ayurvedic formulation, not a cure.', strength: 'moderate', notes: 'Ministry show-cause 2020; SC proceedings 2024. Court record via Supreme Court of India.' },
    ],
  },
  {
    key: 'cdsco-fdc-2025', regulator: 'CDSCO', source: 'S5', source_doc: 'cdsco-fdc-2025', event_group: 'india-fdc-actions',
    action_type: 'ban', title: 'India halts 35 unapproved Fixed Dose Combinations (April 2025)',
    summary: 'CDSCO directed state drug controllers to stop manufacture and sale of 35 unapproved fixed-dose combinations (antidiabetics, antihypertensives, antibiotics, pain relievers, fertility drugs, multivitamins and others) sold without mandatory central clearance. Distinct from the earlier 2016 FDC ban (separate action, do not merge).',
    jurisdiction: 'IN', scope_level: 'class_effect', effective_date: '2025-04-18', published_date: '2025-04-18', status: 'active',
    affected_ingredients: [],
    evidence: [
      { claim_type: 'regulatory_action', claim_text: 'CDSCO (April 2025) ordered halting of manufacture and sale of 35 unapproved FDCs across therapeutic categories.', strength: 'strong', notes: 'Examples include Nefopam+Paracetamol tablets and certain topical antifungal combinations. Full list in CDSCO directive.' },
    ],
  },
];
