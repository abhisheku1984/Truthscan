-- TruthScan core schema (SQLite dialect; portable to Postgres — see supabase/migrations)
PRAGMA foreign_keys = ON;

CREATE TABLE countries (
  id INTEGER PRIMARY KEY,
  iso_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE regulators (
  id INTEGER PRIMARY KEY,
  country_id INTEGER NOT NULL REFERENCES countries(id),
  name TEXT NOT NULL,
  short_name TEXT,
  website TEXT
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT
);

CREATE TABLE brands (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  country_id INTEGER REFERENCES countries(id),
  website TEXT
);

CREATE TABLE manufacturers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  country_id INTEGER REFERENCES countries(id),
  website TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  brand_id INTEGER REFERENCES brands(id),
  manufacturer_id INTEGER REFERENCES manufacturers(id),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified',
  verification_date TEXT,
  last_reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE product_variants (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  net_quantity TEXT,
  form TEXT,
  notes TEXT,
  ingredients_label_text TEXT,
  UNIQUE (product_id, slug)
);

CREATE TABLE barcodes (
  id INTEGER PRIMARY KEY,
  variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  barcode_type TEXT NOT NULL DEFAULT 'EAN-13',
  verified INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE product_images (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id INTEGER REFERENCES product_variants(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt TEXT,
  source TEXT
);

CREATE TABLE ingredients (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  ins_number TEXT,
  e_number TEXT,
  cas_number TEXT,
  kind TEXT NOT NULL DEFAULT 'food_additive',
  common_uses TEXT,
  description TEXT,
  plain_summary TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
);

CREATE TABLE ingredient_identifiers (
  id INTEGER PRIMARY KEY,
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  system TEXT NOT NULL,
  value TEXT NOT NULL,
  UNIQUE (system, value)
);

CREATE TABLE ingredient_synonyms (
  id INTEGER PRIMARY KEY,
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  synonym TEXT NOT NULL UNIQUE
);

CREATE TABLE product_ingredients (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id INTEGER REFERENCES product_variants(id) ON DELETE CASCADE,
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id),
  position INTEGER,
  function TEXT,
  amount_label TEXT,
  is_allergen INTEGER NOT NULL DEFAULT 0,
  evidence_strength TEXT NOT NULL DEFAULT 'moderate'
);

CREATE TABLE sources (
  id INTEGER PRIMARY KEY,
  register_code TEXT UNIQUE,
  title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  source_type TEXT NOT NULL,
  url TEXT NOT NULL,
  published_date TEXT,
  retrieved_date TEXT,
  license_notes TEXT,
  update_frequency TEXT
);

CREATE TABLE source_documents (
  id INTEGER PRIMARY KEY,
  source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  doc_type TEXT,
  published_date TEXT,
  notes TEXT
);

CREATE TABLE regulatory_actions (
  id INTEGER PRIMARY KEY,
  regulator_id INTEGER NOT NULL REFERENCES regulators(id),
  source_id INTEGER NOT NULL REFERENCES sources(id),
  source_document_id INTEGER REFERENCES source_documents(id),
  event_group TEXT,
  action_type TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  scope_level TEXT NOT NULL,
  effective_date TEXT,
  published_date TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  last_verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE affected_products (
  action_id INTEGER NOT NULL REFERENCES regulatory_actions(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id INTEGER REFERENCES product_variants(id) ON DELETE CASCADE,
  note TEXT,
  PRIMARY KEY (action_id, product_id, variant_id)
);

CREATE TABLE affected_ingredients (
  action_id INTEGER NOT NULL REFERENCES regulatory_actions(id) ON DELETE CASCADE,
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  note TEXT,
  PRIMARY KEY (action_id, ingredient_id)
);

CREATE TABLE affected_batches (
  id INTEGER PRIMARY KEY,
  action_id INTEGER NOT NULL REFERENCES regulatory_actions(id) ON DELETE CASCADE,
  variant_id INTEGER REFERENCES product_variants(id) ON DELETE CASCADE,
  batch_code TEXT,
  description TEXT
);

CREATE TABLE evidence_records (
  id INTEGER PRIMARY KEY,
  claim_type TEXT NOT NULL,
  claim_text TEXT NOT NULL,
  action_id INTEGER REFERENCES regulatory_actions(id),
  product_id INTEGER REFERENCES products(id),
  ingredient_id INTEGER REFERENCES ingredients(id),
  source_id INTEGER NOT NULL REFERENCES sources(id),
  source_document_id INTEGER REFERENCES source_documents(id),
  evidence_strength TEXT NOT NULL DEFAULT 'strong',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  reviewed_by INTEGER REFERENCES users(id),
  reviewed_at TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE user_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT,
  city TEXT,
  preferences_json TEXT
);

CREATE TABLE admin_roles (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  granted_by INTEGER,
  granted_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE saved_products (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE user_submissions (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  submission_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  resolved_at TEXT,
  resolved_by INTEGER REFERENCES users(id),
  resolution_note TEXT
);

CREATE TABLE review_tasks (
  id INTEGER PRIMARY KEY,
  subject_type TEXT NOT NULL,
  subject_id INTEGER NOT NULL,
  assigned_to INTEGER REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'open',
  priority INTEGER NOT NULL DEFAULT 3,
  due_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE data_import_history (
  id INTEGER PRIMARY KEY,
  source_id INTEGER REFERENCES sources(id),
  import_type TEXT NOT NULL,
  record_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed',
  performed_by INTEGER REFERENCES users(id),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE audit_logs (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  action TEXT NOT NULL,
  before_json TEXT,
  after_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE quantum_runs (
  id INTEGER PRIMARY KEY,
  run_key TEXT NOT NULL UNIQUE,
  algorithm TEXT NOT NULL,
  simulator TEXT NOT NULL,
  qubits INTEGER,
  p_layers INTEGER,
  shots INTEGER,
  seed INTEGER,
  metrics_json TEXT,
  result_json TEXT,
  notes TEXT,
  executed_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE otp_codes (
  id INTEGER PRIMARY KEY,
  phone TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  consumed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_otp_phone ON otp_codes(phone);

CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE INDEX idx_barcodes_code ON barcodes(code);
CREATE INDEX idx_ing_name ON ingredients(name);
CREATE INDEX idx_actions_type ON regulatory_actions(action_type);
CREATE INDEX idx_evidence_product ON evidence_records(product_id);
CREATE INDEX idx_evidence_ingredient ON evidence_records(ingredient_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
