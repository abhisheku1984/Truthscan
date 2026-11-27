export type SeedProduct = {
  slug: string;
  name: string;
  category: 'food' | 'medicine' | 'cosmetics' | 'supplements';
  brand: string;
  manufacturer: string;
  description: string;
  verification_status: 'verified' | 'identity_verified' | 'needs_review' | 'unverified';
  verification_source: 'S19' | 'S18';
  variants: {
    slug: string;
    name: string;
    net_quantity?: string | null;
    form?: string | null;
    label_text?: string | null;
    barcodes?: { code: string; verified: boolean }[];
    links?: { ingredient: string; function?: string; strength: 'strong' | 'moderate' | 'weak' | 'pending' }[];
  }[];
};

// Real barcodes + label transcriptions from Open Food Facts (S19, ODbL) where verification_source='S19'.
// Identity-only records (S18) carry no barcode and no label text until verified via the admin workflow.
export const products: SeedProduct[] = [
  // ───────────────────────── FOOD & BEVERAGES ─────────────────────────
  {
    slug: 'parle-g-glucose-biscuits', name: 'Parle-G Glucose Biscuits', category: 'food', brand: 'Parle', manufacturer: 'Parle Products Pvt. Ltd.',
    description: 'India\'s mass-market glucose biscuit; wheat-flour based sweet biscuit.',
    verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'parle-g-250', name: 'Parle-G 250 g pack', net_quantity: '250 g', form: 'biscuit',
        label_text: 'Refined wheat flour (maida) (68%), sugar, refined palm oil, invert sugar syrup, iodised salt, raising agents (503(ii), 500(i)), milk solids, flour treatment agent (1101(ii)) and emulsifier of vegetable origin (472e). Contains added flavour (artificial flavouring substances — vanilla). Contains: wheat, milk.',
        barcodes: [{ code: '8901719120800', verified: true }],
        links: [{ ingredient: 'trans-fat', function: 'compositional limit applies to palm oil content', strength: 'pending' }] },
      { slug: 'parle-g-royale', name: 'Parle-G Royale (4 biscuits, 48 g)', net_quantity: '48 g', form: 'biscuit',
        label_text: 'Refined wheat flour (maida) (61%), sugar, refined palm oil, invert sugar syrup, raising agents (503(ii), 500(ii)), milk solids, iodised salt, emulsifier of vegetable origin (472e) and flour treatment agent (1101(ii)). Contains added flavour (artificial flavouring substances — vanilla). Contains: wheat, milk.',
        barcodes: [{ code: '8901719135767', verified: true }] },
    ],
  },
  {
    slug: 'parle-monaco', name: 'Parle Monaco Salted Biscuits', category: 'food', brand: 'Parle', manufacturer: 'Parle Products Pvt. Ltd.',
    description: 'Lightly salted crisp biscuit.',
    verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'monaco-185', name: 'Monaco 185.6 g pack', net_quantity: '185.6 g', form: 'biscuit',
        label_text: 'Refined wheat flour (maida), refined oils (palmolein and palm), sugar, raising agents (503(ii), 341(i)), iodised salt (2.25%), invert sugar syrup, yeast, acidity regulators (270, 296), flour treatment agents (223, 1101(ii), 1100(i)), emulsifier of vegetable origin (472e). Contains added flavours (artificial flavouring substance — butter). Contains: wheat, sulphite.',
        barcodes: [{ code: '8901719135156', verified: true }] },
      { slug: 'monaco-classic', name: 'Monaco Classic', form: 'biscuit',
        label_text: 'Refined wheat flour (maida), refined oils (palmolein and palm), sugar, raising agents (503(ii), 500(ii), 341(i)), iodised salt (2.25%), invert sugar syrup, yeast, acidity regulators (270, 296), flour treatment agents (223, 1101(ii), 1100(i)), emulsifier of vegetable origin (472e), onion.',
        barcodes: [{ code: '8901719121432', verified: true }] },
    ],
  },
  {
    slug: 'parle-20-20-butter-cookies', name: 'Parle 20-20 Butter Cookies', category: 'food', brand: 'Parle', manufacturer: 'Parle Products Pvt. Ltd.',
    description: 'Sweet butter cookies.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: '20-20-200', name: '20-20 Butter Cookies 200 g', net_quantity: '200 g', form: 'biscuit',
        label_text: null, barcodes: [{ code: '8901719121685', verified: true }] },
    ],
  },
  {
    slug: 'parle-crack-jack', name: 'Parle Crack Jack', category: 'food', brand: 'Parle', manufacturer: 'Parle Products Pvt. Ltd.',
    description: 'Salted cracker biscuit.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'crack-jack-63', name: 'Crack Jack 63 g', net_quantity: '63 g', form: 'biscuit',
        label_text: null, barcodes: [{ code: '8901719122217', verified: true }] },
    ],
  },
  {
    slug: 'parle-melody', name: 'Parle Melody Chocolate', category: 'food', brand: 'Parle', manufacturer: 'Parle Products Pvt. Ltd.',
    description: 'Chocolate-coated toffee.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'melody-single', name: 'Melody toffee', form: 'candy', label_text: null,
        barcodes: [{ code: '8901719130854', verified: true }] },
    ],
  },
  {
    slug: 'amul-smoodh-chocolate', name: 'Amul SMOODH Chocolate Flavoured Milk', category: 'food', brand: 'Amul', manufacturer: 'Gujarat Co-operative Milk Marketing Federation (GCMMF)',
    description: 'Flavoured toned milk drink with cocoa.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'smoodh-150', name: 'SMOODH Chocolate 150 ml', net_quantity: '150 ml', form: 'beverage',
        label_text: 'Water, double toned milk (40%), sugar, whey powder, milk solids, cocoa solids (1%), malt extract, emulsifiers and stabilizers (INS 460(i), INS 471, INS 466, INS 407, INS 340, INS 452), nature identical flavouring substance (chocolate) and iodised salt.',
        barcodes: [{ code: '8902579002497', verified: true }] },
    ],
  },
  {
    slug: 'amul-velvet-milk-chocolate', name: 'Amul Velvet Milk Chocolate', category: 'food', brand: 'Amul', manufacturer: 'GCMMF',
    description: 'Milk chocolate.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'velvet-bar', name: 'Velvet Milk Chocolate bar', form: 'chocolate',
        label_text: 'Milk solids, cocoa butter, cocoa solids, sugar, emulsifiers (322, 476), anticaking agent (500(ii)).',
        barcodes: [{ code: '8901262072601', verified: true }] },
    ],
  },
  {
    slug: 'amul-rasmalai', name: 'Amul Rasmalai', category: 'food', brand: 'Amul', manufacturer: 'GCMMF',
    description: 'Frozen milk-based dessert.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'rasmalai-500', name: 'Rasmalai 500 g', net_quantity: '500 g', form: 'dessert',
        label_text: 'Rabdi (milk solids, sugar), chhana (milk, lactic acid) (24%), pistachio (0.4%), nature identical flavouring substances.',
        barcodes: [{ code: '8901262178679', verified: true }] },
    ],
  },
  {
    slug: 'amul-probiotic-buttermilk', name: 'Amul Probiotic Buttermilk', category: 'food', brand: 'Amul', manufacturer: 'GCMMF',
    description: 'Probiotic cultured buttermilk drink.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'probiotic-buttermilk', name: 'Probiotic Buttermilk', form: 'beverage',
        label_text: 'Milk solids, water, iodized salt, probiotic bacterial strains (Lactobacillus acidophilus, Bifidobacterium lactis, Lactobacillus rhamnosus), nature identical flavouring substances.',
        barcodes: [{ code: '8901262201100', verified: true }] },
    ],
  },
  {
    slug: 'amul-masti-curd', name: 'Amul Masti Dahi (Curd)', category: 'food', brand: 'Amul', manufacturer: 'GCMMF',
    description: 'Fresh pasteurised curd.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'masti-curd', name: 'Masti Curd', form: 'dairy',
        label_text: 'Pasteurised toned milk, milk solids, active culture.',
        barcodes: [{ code: '8901262202169', verified: true }] },
    ],
  },
  {
    slug: 'amul-butter', name: 'Amul Butter', category: 'food', brand: 'Amul', manufacturer: 'GCMMF',
    description: 'Pasteurised table butter — India\'s flagship butter brand. Label transcription pending verification.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'butter-100', name: 'Amul Butter 100 g', net_quantity: '100 g', form: 'dairy', label_text: null,
        links: [{ ingredient: 'trans-fat', function: 'compositional limit (naturally occurring ruminant trans fats treated separately)', strength: 'pending' }] },
    ],
  },
  {
    slug: 'maggi-2-minute-noodles', name: 'Maggi 2-Minute Masala Noodles', category: 'food', brand: 'Maggi', manufacturer: 'Nestlé India Ltd.',
    description: 'Instant noodles with masala tastemaker. Subject of the 2015 FSSAI ban (set aside by the Bombay High Court later that year) — see the product report for the full, dated timeline.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'maggi-70', name: 'Maggi Masala 70 g single pack', net_quantity: '70 g', form: 'instant noodles', label_text: null,
        links: [{ ingredient: 'monosodium-glutamate', function: 'flavour enhancer in tastemaker (label verification pending)', strength: 'pending' }] },
    ],
  },
  {
    slug: 'mdh-madras-curry-powder', name: 'MDH Madras Curry Powder', category: 'food', brand: 'MDH', manufacturer: 'Mahashian Di Hatti Ltd.',
    description: 'Spice blend. Named in the Hong Kong CFS ethylene oxide alert (April 2024); FSSAI testing of Indian samples (May 2024) found no ethylene oxide. Not recalled or banned in India.',
    verification_status: 'verified', verification_source: 'S18',
    variants: [
      { slug: 'madras-curry-100', name: 'Madras Curry Powder 100 g', net_quantity: '100 g', form: 'spice blend', label_text: null },
    ],
  },
  {
    slug: 'mdh-sambhar-masala', name: 'MDH Sambhar Masala', category: 'food', brand: 'MDH', manufacturer: 'Mahashian Di Hatti Ltd.',
    description: 'Spice blend. Named in the Hong Kong CFS ethylene oxide alert (April 2024).',
    verification_status: 'verified', verification_source: 'S18',
    variants: [
      { slug: 'sambhar-masala-100', name: 'Sambhar Masala 100 g', net_quantity: '100 g', form: 'spice blend', label_text: null },
    ],
  },
  {
    slug: 'mdh-curry-powder', name: 'MDH Curry Powder (Mixed Masala)', category: 'food', brand: 'MDH', manufacturer: 'Mahashian Di Hatti Ltd.',
    description: 'Mixed masala powder. Named in the Hong Kong CFS ethylene oxide alert (April 2024).',
    verification_status: 'verified', verification_source: 'S18',
    variants: [
      { slug: 'curry-powder-100', name: 'Curry Powder 100 g', net_quantity: '100 g', form: 'spice blend', label_text: null },
    ],
  },
  {
    slug: 'everest-fish-curry-masala', name: 'Everest Fish Curry Masala', category: 'food', brand: 'Everest', manufacturer: 'Everest Food Products Pvt. Ltd.',
    description: 'Spice blend. Recalled in Singapore (SFA, April 2024) and flagged in Hong Kong over ethylene oxide residue; FSSAI testing of Indian samples (May 2024) found no ethylene oxide. Not recalled or banned in India.',
    verification_status: 'verified', verification_source: 'S18',
    variants: [
      { slug: 'fish-curry-100', name: 'Fish Curry Masala 100 g', net_quantity: '100 g', form: 'spice blend', label_text: null },
    ],
  },
  {
    slug: 'britannia-good-day', name: 'Britannia Good Day Cookies', category: 'food', brand: 'Britannia', manufacturer: 'Britannia Industries Ltd.',
    description: 'Sweet cookies range (butter, cashew and other variants).', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'good-day-butter-60', name: 'Good Day Butter Cookies 60 g', net_quantity: '60 g', form: 'biscuit',
        label_text: 'Refined wheat flour (maida), refined palm & palmolein oil, sugar, invert sugar syrup, milk products (milk solids & butter 0.5%), raising agents (503(ii) & 500(ii)), iodised salt, artificial (butter, milk & vanilla) & natural flavouring substances and emulsifiers (472e & 322(i)). Contains wheat, milk and soy.',
        barcodes: [{ code: '8901063092686', verified: true }] },
      { slug: 'good-day-cashew', name: 'Good Day Cashew Cookies', form: 'biscuit',
        label_text: 'Refined wheat flour (maida), refined palm oil, sugar, cashew nuts (1.8%), invert sugar, milk solids, butter (0.6%), raising agents (503(ii) & 500(ii)), iodised salt, emulsifiers (322(i), 471 & 472e) and flavours (nature identical and artificial — milk and vanilla flavouring substances).',
        barcodes: [{ code: '8901063093355', verified: true }] },
    ],
  },
  {
    slug: 'britannia-bourbon', name: 'Britannia Bourbon Chocolate Sandwich Biscuits', category: 'food', brand: 'Britannia', manufacturer: 'Britannia Industries Ltd.',
    description: 'Chocolate crème sandwich biscuits.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'bourbon-50', name: 'Bourbon 50 g', net_quantity: '50 g', form: 'biscuit',
        label_text: 'Refined wheat flour (maida), sugar, refined palm oil, edible maize starch, cocoa solids (2.7%), milk solids, raising agents (500(i) & 503(ii)), emulsifiers (471 & 322(i)) and iodised salt. Contains permitted natural (150a & 150d) & synthetic (122, 110, 133 & 102) food colours and added flavours (nature identical & artificial — vanilla, chocolate, milk, milky cocoa flavouring substances). Contains wheat, milk and soya.',
        barcodes: [{ code: '8901063139329', verified: true }] },
    ],
  },
  {
    slug: 'britannia-nutri-choice', name: 'Britannia NutriChoice Digestive Biscuits', category: 'food', brand: 'Britannia', manufacturer: 'Britannia Industries Ltd.',
    description: 'Wheat-based digestive biscuit.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: 'nutri-choice', name: 'NutriChoice Digestive', form: 'biscuit',
        label_text: 'Refined wheat flour (maida), refined palm & palmolein oil, raising agents (503(ii) & 500(ii)), iodised salt, milk solids, yeast, natural & nature identical flavouring substances, emulsifier (322(i)), acidity regulators (330 & 334) and dough conditioner (223). Contains wheat, milk, soy and sulphite.',
        barcodes: [{ code: '8901063026308', verified: true }] },
    ],
  },
  {
    slug: 'britannia-50-50-maska-chaska', name: 'Britannia 50-50 Maska Chaska', category: 'food', brand: 'Britannia', manufacturer: 'Britannia Industries Ltd.',
    description: 'Sweet-salted crackers with butter and chives.', verification_status: 'verified', verification_source: 'S19',
    variants: [
      { slug: '50-50-maska-40', name: '50-50 Maska Chaska 40 g', net_quantity: '40 g', form: 'biscuit',
        label_text: 'Refined wheat flour (maida), refined palm & palmolein oil, sugar, liquid glucose, raising agents (503(ii), 341(ii), 500(ii) & 450(i)), butter (1.2%), black salt, milk solids, dehydrated vegetable (chives) (1%), iodised salt, nature identical flavouring substance, dough conditioner (223) and improvers (1101(i) & xylanase). Contains wheat, milk and sulphite.',
        barcodes: [{ code: '8901063017627', verified: true }] },
    ],
  },
  {
    slug: 'lays-magic-masala', name: "Lay's India's Magic Masala", category: 'food', brand: "Lay's", manufacturer: 'PepsiCo India Holdings',
    description: 'Potato chips, masala flavour. Label transcription pending verification.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'lays-masala-52', name: "Lay's Magic Masala 52 g", net_quantity: '52 g', form: 'snack', label_text: null },
    ],
  },
  {
    slug: 'kurkure-masala-munch', name: 'Kurkure Masala Munch', category: 'food', brand: 'Kurkure', manufacturer: 'PepsiCo India Holdings',
    description: 'Extruded corn-and-rice snack. Label transcription pending verification.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'kurkure-90', name: 'Masala Munch 90 g', net_quantity: '90 g', form: 'snack', label_text: null },
    ],
  },
  {
    slug: 'kissan-mixed-fruit-jam', name: 'Kissan Mixed Fruit Jam', category: 'food', brand: 'Kissan', manufacturer: 'Hindustan Unilever Ltd.',
    description: 'Fruit jam. Label transcription pending verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'kissan-jam-700', name: 'Mixed Fruit Jam 700 g', net_quantity: '700 g', form: 'jam', label_text: null },
    ],
  },
  {
    slug: 'cadbury-dairy-milk', name: 'Cadbury Dairy Milk', category: 'food', brand: 'Cadbury', manufacturer: 'Mondelez India Foods Pvt. Ltd.',
    description: 'Milk chocolate bar. Label transcription pending verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'dairy-milk-50', name: 'Dairy Milk 50 g', net_quantity: '50 g', form: 'chocolate', label_text: null },
    ],
  },
  {
    slug: 'bournvita', name: 'Cadbury Bournvita Malt Drink', category: 'food', brand: 'Bournvita', manufacturer: 'Mondelez India Foods Pvt. Ltd.',
    description: 'Malt-based chocolate drink mix. Label transcription pending verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'bournvita-500', name: 'Bournvita 500 g jar', net_quantity: '500 g', form: 'drink mix', label_text: null },
    ],
  },
  {
    slug: 'tata-tea-gold', name: 'Tata Tea Gold', category: 'food', brand: 'Tata Tea', manufacturer: 'Tata Consumer Products Ltd.',
    description: 'Assam CTC leaf tea blend.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'tata-tea-gold-500', name: 'Tata Tea Gold 500 g', net_quantity: '500 g', form: 'tea', label_text: null },
    ],
  },
  {
    slug: 'nescafe-classic', name: 'Nescafé Classic Instant Coffee', category: 'food', brand: 'Nescafé', manufacturer: 'Nestlé India Ltd.',
    description: 'Spray-dried instant coffee (100% coffee).', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'nescafe-50', name: 'Nescafé Classic 50 g jar', net_quantity: '50 g', form: 'instant coffee', label_text: null },
    ],
  },
  {
    slug: 'frooti-mango-drink', name: 'Frooti Fresh n Juicy Mango Drink', category: 'food', brand: 'Frooti', manufacturer: 'Parle Agro Pvt. Ltd.',
    description: 'Mango fruit beverage (drink, not juice). Label transcription pending verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'frooti-160', name: 'Frooti 160 ml Tetra', net_quantity: '160 ml', form: 'beverage', label_text: null },
    ],
  },
  {
    slug: 'thums-up', name: 'Thums Up', category: 'food', brand: 'Thums Up', manufacturer: 'Coca-Cola India Pvt. Ltd.',
    description: 'Carbonated soft drink (cola). Label transcription pending verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'thums-up-750', name: 'Thums Up 750 ml PET', net_quantity: '750 ml', form: 'beverage', label_text: null,
        links: [{ ingredient: 'aspartame', function: 'sweetener in some diet variants — this variant unverified', strength: 'pending' }] },
    ],
  },
  {
    slug: 'real-mixed-fruit-juice', name: 'Real Mixed Fruit Juice', category: 'food', brand: 'Real', manufacturer: 'Dabur India Ltd.',
    description: 'Mixed fruit beverage. Label transcription pending verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'real-1ltr', name: 'Real Mixed Fruit 1 L', net_quantity: '1 L', form: 'beverage', label_text: null },
    ],
  },
  {
    slug: 'haldirams-aloo-bhujia', name: "Haldiram's Aloo Bhujia", category: 'food', brand: "Haldiram's", manufacturer: 'Haldiram Snacks Pvt. Ltd.',
    description: 'Potato-and-gramflour namkeen. Label transcription pending verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'aloo-bhujia-200', name: 'Aloo Bhujia 200 g', net_quantity: '200 g', form: 'snack', label_text: null },
    ],
  },
  {
    slug: 'kelloggs-corn-flakes', name: "Kellogg's Corn Flakes Original", category: 'food', brand: "Kellogg's", manufacturer: 'Kellogg India Pvt. Ltd.',
    description: 'Breakfast cereal. Label transcription pending verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'corn-flakes-275', name: 'Corn Flakes 275 g box', net_quantity: '275 g', form: 'cereal', label_text: null },
    ],
  },

  // ───────────────────────────── MEDICINES ────────────────────────────
  {
    slug: 'zantac', name: 'Zantac (ranitidine)', category: 'medicine', brand: 'Zantac', manufacturer: 'GlaxoSmithKline (GSK)',
    description: 'Ranitidine H2-blocker for acid reflux and ulcers. GSK voluntarily withdrew Zantac from the Indian market in 2019 amid NDMA concerns; the US FDA requested removal of all ranitidine products from the US market in April 2020. Ranitidine itself is NOT banned in India — see the country-wise section of this report.',
    verification_status: 'verified', verification_source: 'S18',
    variants: [
      { slug: 'zantac-150', name: 'Zantac 150 mg tablets', form: 'tablet', label_text: null,
        links: [{ ingredient: 'ranitidine', function: 'active ingredient', strength: 'strong' }] },
    ],
  },
  {
    slug: 'crocin-advance', name: 'Crocin Advance', category: 'medicine', brand: 'Crocin', manufacturer: 'Haleon India (formerly GSK Consumer Healthcare)',
    description: 'Paracetamol 500 mg tablet for fever and pain. Standard OTC medicine; no product-specific regulatory actions in our sources. Do not exceed labelled doses — many combination products also contain paracetamol.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'crocin-500', name: 'Crocin Advance 500 mg tablet', form: 'tablet', label_text: null,
        links: [{ ingredient: 'paracetamol', function: 'active ingredient', strength: 'strong' }] },
    ],
  },
  {
    slug: 'dolo-650', name: 'Dolo 650', category: 'medicine', brand: 'Dolo', manufacturer: 'Micro Labs Ltd.',
    description: 'Paracetamol 650 mg tablet for fever and pain. No product-specific regulatory actions in our sources; the FDA 2011 restriction on combination acetaminophen products applies at class level (US).',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'dolo-650-tab', name: 'Dolo 650 tablet', form: 'tablet', label_text: null,
        links: [{ ingredient: 'paracetamol', function: 'active ingredient', strength: 'strong' }] },
    ],
  },
  {
    slug: 'combiflam', name: 'Combiflam', category: 'medicine', brand: 'Combiflam', manufacturer: 'Sanofi India Ltd.',
    description: 'Fixed-dose combination: Ibuprofen 400 mg + Paracetamol 325 mg. Combination painkiller; paracetamol component is subject to the US class-level restriction on combination products (2011). No Indian ban on this combination.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'combiflam-tab', name: 'Combiflam tablet', form: 'tablet', label_text: null,
        links: [{ ingredient: 'paracetamol', function: 'active ingredient (with ibuprofen)', strength: 'strong' }] },
    ],
  },
  {
    slug: 'disprin', name: 'Disprin', category: 'medicine', brand: 'Disprin', manufacturer: 'Reckitt Benckiser (India) Ltd.',
    description: 'Dispersible aspirin 325 mg for pain and fever. No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'disprin-tab', name: 'Disprin dispersible tablet', form: 'tablet', label_text: null },
    ],
  },
  {
    slug: 'brufen', name: 'Brufen', category: 'medicine', brand: 'Brufen', manufacturer: 'Abbott India Ltd.',
    description: 'Ibuprofen 400 mg NSAID. No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'brufen-400', name: 'Brufen 400 mg tablet', form: 'tablet', label_text: null },
    ],
  },
  {
    slug: 'volini-gel', name: 'Volini Pain Relief Gel', category: 'medicine', brand: 'Volini', manufacturer: 'Sun Pharmaceutical Industries Ltd.',
    description: 'Topical analgesic gel (diclofenac diethylamine + linseed oil + menthol + methyl salicylate). Contains human-use diclofenac: the Indian restriction on diclofenac applies to VETERINARY use only — human topical formulations are unaffected.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'volini-30', name: 'Volini Gel 30 g', net_quantity: '30 g', form: 'topical gel', label_text: null,
        links: [{ ingredient: 'diclofenac-vet', function: 'active ingredient (human topical) — vet restriction does not apply to this product', strength: 'moderate' }] },
    ],
  },
  {
    slug: 'moov-cream', name: 'Moov Strong Diclofenac Cream', category: 'medicine', brand: 'Moov', manufacturer: 'Reckitt Benckiser (India) Ltd.',
    description: 'Topical analgesic (diclofenac diethylamine). Human-use formulation — unaffected by the veterinary diclofenac restriction.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'moov-30', name: 'Moov cream 30 g', net_quantity: '30 g', form: 'topical cream', label_text: null,
        links: [{ ingredient: 'diclofenac-vet', function: 'active ingredient (human topical)', strength: 'moderate' }] },
    ],
  },
  {
    slug: 'omnigel', name: 'Omnigel', category: 'medicine', brand: 'Omnigel', manufacturer: 'Cipla Ltd.',
    description: 'Topical diclofenac gel for pain. Human-use formulation — unaffected by the veterinary diclofenac restriction.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'omnigel-30', name: 'Omnigel 30 g', net_quantity: '30 g', form: 'topical gel', label_text: null,
        links: [{ ingredient: 'diclofenac-vet', function: 'active ingredient (human topical)', strength: 'moderate' }] },
    ],
  },
  {
    slug: 'vicks-vaporub', name: 'Vicks VapoRub', category: 'medicine', brand: 'Vicks', manufacturer: 'Procter & Gamble Health Ltd.',
    description: 'Inhalant decongestant ointment (menthol, camphor, eucalyptus oil). No product-specific regulatory actions in our sources; not for use in children under 2 years (label warning class).',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'vicks-50', name: 'VapoRub 50 ml jar', net_quantity: '50 ml', form: 'ointment', label_text: null },
    ],
  },
  {
    slug: 'eno-fruit-salts', name: 'Eno Fruit Salt', category: 'medicine', brand: 'Eno', manufacturer: 'Haleon India',
    description: 'Antacid effervescent (sodium bicarbonate + citric acid + sodium carbonate). No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'eno-100', name: 'Eno regular 100 g bottle', net_quantity: '100 g', form: 'effervescent powder', label_text: null },
    ],
  },
  {
    slug: 'gelusil-mps', name: 'Gelusil MPS', category: 'medicine', brand: 'Gelusil', manufacturer: 'Pfizer Ltd.',
    description: 'Antacid + antiflatulent (magnesium hydroxide, aluminium hydroxide, simethicone). No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'gelusil-tab', name: 'Gelusil MPS tablet', form: 'tablet', label_text: null },
    ],
  },
  {
    slug: 'digene-gel', name: 'Digene Gel', category: 'medicine', brand: 'Digene', manufacturer: 'Abbott India Ltd.',
    description: 'Antacid gel (magnesium/aluminium hydroxide + simethicone). No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'digene-200', name: 'Digene Gel 200 ml', net_quantity: '200 ml', form: 'oral gel', label_text: null },
    ],
  },
  {
    slug: 'ascoril-ls-syrup', name: 'Ascoril LS Syrup', category: 'medicine', brand: 'Ascoril', manufacturer: 'Glenmark Pharmaceuticals Ltd.',
    description: 'Cough syrup combination (ambroxol + levosalbutamol + guaifenesin). Prescription medicine; no product-specific regulatory actions in our sources. Contains no codeine — see the codeine ingredient record for paediatric cough-medicine restrictions.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'ascoril-ls-100', name: 'Ascoril LS 100 ml', net_quantity: '100 ml', form: 'syrup', label_text: null },
    ],
  },
  {
    slug: 'sinarest', name: 'Sinarest', category: 'medicine', brand: 'Sinarest', manufacturer: 'Centaur Pharmaceuticals Pvt. Ltd.',
    description: 'Cold combination tablet (paracetamol + phenylephrine + cetirizine). Contains paracetamol — the US 2011 combination-product restriction is class-level and US-scoped.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'sinarest-tab', name: 'Sinarest tablet', form: 'tablet', label_text: null,
        links: [{ ingredient: 'paracetamol', function: 'active ingredient (combination)', strength: 'strong' }] },
    ],
  },
  {
    slug: 'zandu-balm', name: 'Zandu Balm', category: 'medicine', brand: 'Zandu', manufacturer: 'Emami Ltd.',
    description: 'Ayurvedic-style topical analgesic balm (menthol, methyl salicylate, eucalyptus oil). No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'zandu-25', name: 'Zandu Balm 25 ml', net_quantity: '25 ml', form: 'balm', label_text: null },
    ],
  },
  {
    slug: 'augmentin-625', name: 'Augmentin 625 Duo', category: 'medicine', brand: 'Augmentin', manufacturer: 'GlaxoSmithKline (GSK)',
    description: 'Prescription antibiotic (amoxicillin + clavulanic acid). No product-specific regulatory actions in our sources; antibiotic stewardship applies — prescription only, complete the course as directed by your doctor.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'augmentin-625-tab', name: 'Augmentin 625 mg tablet', form: 'tablet', label_text: null },
    ],
  },
  {
    slug: 'pan-d', name: 'Pan-D', category: 'medicine', brand: 'Pan-D', manufacturer: 'Alkem Laboratories Ltd.',
    description: 'Fixed-dose combination (pantoprazole + domperidone) for acid reflux. This combination is lawfully marketed in India; it is NOT among the FDCs halted by CDSCO in 2016 or 2025.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'pan-d-cap', name: 'Pan-D capsule', form: 'capsule', label_text: null },
    ],
  },

  // ─────────────────── COSMETICS & PERSONAL CARE ──────────────────────
  {
    slug: 'dettol-original-handwash', name: 'Dettol Original Handwash', category: 'cosmetics', brand: 'Dettol', manufacturer: 'Reckitt Benckiser (India) Ltd.',
    description: 'Antiseptic liquid handwash. Its marketed antiseptic active is chloroxylenol (PCMX) — permitted in India and the EU within cosmetic limits. Not covered by the US 2016 antiseptic-wash rule (which addressed triclosan and other actives).',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'dettol-200', name: 'Dettol Original 200 ml', net_quantity: '200 ml', form: 'liquid handwash', label_text: null,
        links: [{ ingredient: 'chloroxylenol', function: 'antiseptic active (brand-marketed)', strength: 'moderate' }] },
    ],
  },
  {
    slug: 'godrej-expert-hair-dye', name: 'Godrej Expert Hair Colour', category: 'cosmetics', brand: 'Godrej Expert', manufacturer: 'Godrej Consumer Products Ltd.',
    description: 'Oxidative (permanent) hair colour range. PPD is a classic ingredient of permanent hair dyes — the EU limits it to 2% with mandatory allergy warnings. Label verification for this specific product is pending.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'godrej-expert-black', name: 'Godrej Expert Rich Crème (Black)', form: 'hair colour', label_text: null,
        links: [{ ingredient: 'ppd', function: 'oxidative dye intermediate (label verification pending)', strength: 'pending' }] },
    ],
  },
  {
    slug: 'vaseline-petroleum-jelly', name: 'Vaseline Pure Petroleum Jelly', category: 'cosmetics', brand: 'Vaseline', manufacturer: 'Hindustan Unilever Ltd. (India)',
    description: 'Occlusive skin protectant — petrolatum-based. No regulatory actions recorded in our sources for petrolatum.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'vaseline-50', name: 'Vaseline Jelly 50 ml', net_quantity: '50 ml', form: 'jelly', label_text: null },
    ],
  },
  {
    slug: 'pears-pure-gentle-soap', name: 'Pears Pure & Gentle Soap', category: 'cosmetics', brand: 'Pears', manufacturer: 'Hindustan Unilever Ltd.',
    description: 'Glycerin-based bathing bar with a saponified vegetable oil base.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'pears-125', name: 'Pears 125 g bar', net_quantity: '125 g', form: 'soap bar', label_text: null,
        links: [{ ingredient: 'sodium-palmate', function: 'soap base', strength: 'moderate' }] },
    ],
  },
  {
    slug: 'dove-beauty-bar', name: 'Dove Beauty Bar', category: 'cosmetics', brand: 'Dove', manufacturer: 'Hindustan Unilever Ltd.',
    description: 'Syndet (non-soap) cleansing bar with a saponified oil base component; marketed as ¼ moisturising cream.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'dove-100', name: 'Dove 100 g bar', net_quantity: '100 g', form: 'cleansing bar', label_text: null,
        links: [{ ingredient: 'sodium-palmate', function: 'soap base component', strength: 'weak' }] },
    ],
  },
  {
    slug: 'ponds-light-moisturiser', name: "Pond's Light Moisturiser", category: 'cosmetics', brand: "Pond's", manufacturer: 'Hindustan Unilever Ltd.',
    description: 'Facial moisturiser. Ingredient list pending label verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'ponds-100', name: "Pond's Light Moisturiser 100 ml", net_quantity: '100 ml', form: 'cream', label_text: null },
    ],
  },
  {
    slug: 'glow-lovely-cream', name: 'Glow & Lovely Advanced Multivitamin Cream', category: 'cosmetics', brand: 'Glow & Lovely', manufacturer: 'Hindustan Unilever Ltd.',
    description: 'Skin-brightening moisturiser (formerly "Fair & Lovely"; renamed 2020). Cosmetic skin-brightening products as a class deserve ingredient scrutiny — hydroquinone is banned in the EU and unapproved OTC in the US, and mercury above 1 ppm is phased out under the Minamata Convention. This product\'s label is pending verification; no adverse regulatory action on this product is recorded in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'glow-lovely-50', name: 'Glow & Lovely 50 g', net_quantity: '50 g', form: 'cream', label_text: null },
    ],
  },
  {
    slug: 'lakme-sun-expert', name: 'Lakmé Sun Expert SPF 50 Sunscreen', category: 'cosmetics', brand: 'Lakmé', manufacturer: 'Hindustan Unilever Ltd.',
    description: 'Sunscreen range. UV filters vary by variant; titanium dioxide is a common mineral filter in sunscreens (the EU food-additive ban on E171 does not apply to cosmetics). Label verification pending.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'lakme-spf50', name: 'Lakmé Sun Expert SPF 50 PA+++ 50 ml', net_quantity: '50 ml', form: 'sunscreen lotion', label_text: null },
    ],
  },
  {
    slug: 'nivea-soft-cream', name: 'NIVEA Soft Light Moisturiser', category: 'cosmetics', brand: 'NIVEA', manufacturer: 'Beiersdorf India Pvt. Ltd.',
    description: 'Light facial/body moisturiser. Ingredient list pending label verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'nivea-soft-100', name: 'NIVEA Soft 100 ml', net_quantity: '100 ml', form: 'cream', label_text: null },
    ],
  },
  {
    slug: 'garnier-skin-natural', name: 'Garnier Skin Naturals Face Wash Range', category: 'cosmetics', brand: 'Garnier', manufacturer: "L'Oréal India Pvt. Ltd.",
    description: 'Face wash range (variants differ). Ingredient lists pending label verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'garnier-fw-50', name: 'Garnier Skin Naturals Face Wash 50 g', net_quantity: '50 g', form: 'face wash', label_text: null },
    ],
  },
  {
    slug: 'himalaya-neem-face-wash', name: 'Himalaya Purifying Neem Face Wash', category: 'cosmetics', brand: 'Himalaya', manufacturer: 'Himalaya Wellness Company',
    description: 'Herbal face wash (neem + turmeric). Ingredient list pending label verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'himalaya-neem-100', name: 'Neem Face Wash 100 ml', net_quantity: '100 ml', form: 'face wash', label_text: null },
    ],
  },
  {
    slug: 'mamaearth-ubtan-face-wash', name: 'Mamaearth Ubtan Face Wash', category: 'cosmetics', brand: 'Mamaearth', manufacturer: 'Honasa Consumer Pvt. Ltd.',
    description: 'Turmeric/saffron-based face wash. Ingredient list pending label verification.', verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'mamaearth-ubtan-100', name: 'Ubtan Face Wash 100 ml', net_quantity: '100 ml', form: 'face wash', label_text: null },
    ],
  },

  // ────────────────────── HEALTH SUPPLEMENTS ──────────────────────────
  {
    slug: 'revital-h', name: 'Revital H', category: 'supplements', brand: 'Revital', manufacturer: 'Sun Pharmaceutical Industries Ltd.',
    description: 'Multivitamin + mineral + ginseng capsule marketed for everyday vitality. Classified as a nutraceutical/Ayurvedic formulation. No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'revital-30', name: 'Revital H 30 capsules', form: 'capsule', label_text: null },
    ],
  },
  {
    slug: 'ensure-diabetes-care', name: 'Ensure Diabetes Care', category: 'supplements', brand: 'Ensure', manufacturer: 'Abbott India Ltd.',
    description: 'Diabetes-specific nutrition powder (slow-release carb system). A food for special dietary use — not a diabetes treatment. No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'ensure-dc-400', name: 'Ensure Diabetes Care 400 g tin', net_quantity: '400 g', form: 'nutrition powder', label_text: null },
    ],
  },
  {
    slug: 'horlicks-protein-plus', name: 'Horlicks Protein Plus', category: 'supplements', brand: 'Horlicks', manufacturer: 'Hindustan Unilever Ltd.',
    description: 'High-protein malt-based nutrition drink. Protein source includes milk protein. No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'horlicks-pp-400', name: 'Protein Plus 400 g jar', net_quantity: '400 g', form: 'drink mix', label_text: null,
        links: [{ ingredient: 'whey-protein', function: 'protein source component (milk protein)', strength: 'pending' }] },
    ],
  },
  {
    slug: 'muscleblaze-whey-protein', name: 'MuscleBlaze Whey Protein', category: 'supplements', brand: 'MuscleBlaze', manufacturer: 'Bright Lifecare Pvt. Ltd.',
    description: 'Sports nutrition whey protein powder. Buy from authorised sellers with batch testing — protein spiking and heavy-metal contamination are recurring quality risks in the category.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'mb-whey-1kg', name: 'Whey Protein 1 kg', net_quantity: '1 kg', form: 'protein powder', label_text: null,
        links: [{ ingredient: 'whey-protein', function: 'primary protein source', strength: 'strong' }] },
    ],
  },
  {
    slug: 'dabur-chyawanprash', name: 'Dabur Chyawanprash', category: 'supplements', brand: 'Dabur', manufacturer: 'Dabur India Ltd.',
    description: 'Ayurvedic amla-based health supplement (40+ herbs). Licensed under AYUSH regulations. No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'chyawanprash-1kg', name: 'Chyawanprash 1 kg', net_quantity: '1 kg', form: 'jam/paste', label_text: null },
    ],
  },
  {
    slug: 'himalaya-ashwagandha', name: 'Himalaya Ashwagandha Tablets', category: 'supplements', brand: 'Himalaya', manufacturer: 'Himalaya Wellness Company',
    description: 'Single-herb Ashwagandha (Withania somnifera) root extract tablets. No product-specific regulatory actions in our sources; herbal supplements with pharmacological activity deserve medicine-interaction review.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'ashwagandha-60', name: 'Ashwagandha 60 tablets', form: 'tablet', label_text: null },
    ],
  },
  {
    slug: 'kapiva-shilajit', name: 'Kapiva Shilajit Resin', category: 'supplements', brand: 'Kapiva', manufacturer: 'Kapiva (Aadi Herbs)',
    description: 'Shilajit mineral-pitch resin supplement. Mineral-based preparations can carry heavy-metal risk if untested — see the class-level NIH/NCCIH caution on Ayurvedic preparations with metal content. No product-specific regulatory actions recorded in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'kapiva-shilajit-20', name: 'Shilajit Resin 20 g', net_quantity: '20 g', form: 'resin', label_text: null },
    ],
  },
  {
    slug: 'dabur-pudin-hara', name: 'Dabur Pudin Hara Pearls', category: 'supplements', brand: 'Dabur', manufacturer: 'Dabur India Ltd.',
    description: 'Ayurvedic digestive capsules (pudina satva / mint). No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'pudin-hara-10', name: 'Pudin Hara Pearls (10 caps)', form: 'capsule', label_text: null },
    ],
  },
  {
    slug: 'nutrilite-all-plant-protein', name: 'Nutrilite All Plant Protein Powder', category: 'supplements', brand: 'Nutrilite', manufacturer: 'Amway India Enterprises Pvt. Ltd.',
    description: 'Soy/pea/wheat protein blend supplement. No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'nutrilite-app-1kg', name: 'All Plant Protein 1 kg', net_quantity: '1 kg', form: 'protein powder', label_text: null },
    ],
  },
  {
    slug: 'protinex-original', name: 'Protinex Original', category: 'supplements', brand: 'Protinex', manufacturer: 'Danone India (Wockhardt nutrition legacy)',
    description: 'High-protein nutrition powder (skimmed milk protein + soy). No product-specific regulatory actions in our sources.',
    verification_status: 'identity_verified', verification_source: 'S18',
    variants: [
      { slug: 'protinex-400', name: 'Protinex Original 400 g', net_quantity: '400 g', form: 'nutrition powder', label_text: null },
    ],
  },
  {
    slug: 'patanjali-coronil', name: 'Patanjali Coronil', category: 'supplements', brand: 'Patanjali', manufacturer: 'Patanjali Ayurved Ltd.',
    description: 'Ayurvedic formulation (giloy, tulsi, ashwagandha) licensed as an immunity supporter. It is NOT a COVID-19 cure: the AYUSH Ministry issued a show-cause over cure claims (2020) and the Supreme Court of India restrained misleading advertisements (2024). See the product report for the dated evidence.',
    verification_status: 'verified', verification_source: 'S18',
    variants: [
      { slug: 'coronil-kit', name: 'Coronil kit (tablets + syrup)', form: 'kit', label_text: null },
    ],
  },
];
