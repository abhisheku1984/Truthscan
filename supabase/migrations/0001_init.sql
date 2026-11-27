-- TruthScan — PostgreSQL schema (Supabase-ready)
-- Mirrors server/src/db/schema.sql; run in the Supabase SQL editor.
-- Note: RLS policies are provided for user-owned tables; public read of core
-- product data is served through the API layer with role checks.

CREATE TABLE countries (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  iso_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE regulators (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  country_id BIGINT NOT NULL REFERENCES countries(id),
  name TEXT NOT NULL,
  short_name TEXT,
  website TEXT
);

CREATE TABLE categories (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT
);

CREATE TABLE brands (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  country_id BIGINT REFERENCES countries(id),
  website TEXT
);

CREATE TABLE manufacturers (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  country_id BIGINT REFERENCES countries(id),
  website TEXT
);

CREATE TABLE products (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES categories(id),
  brand_id BIGINT REFERENCES brands(id),
  manufacturer_id BIGINT REFERENCES manufacturers(id),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified',
  verification_date DATE,
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE product_variants (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  net_quantity TEXT,
  form TEXT,
  notes TEXT,
  ingredients_label_text TEXT,
  UNIQUE (product_id, slug)
);

CREATE TABLE barcodes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  variant_id BIGINT NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  barcode_type TEXT NOT NULL DEFAULT 'EAN-13',
  verified BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE product_images (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id BIGINT REFERENCES product_variants(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt TEXT,
  source TEXT
);

CREATE TABLE ingredients (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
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
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ingredient_id BIGINT NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  system TEXT NOT NULL,
  value TEXT NOT NULL,
  UNIQUE (system, value)
);

CREATE TABLE ingredient_synonyms (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ingredient_id BIGINT NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  synonym TEXT NOT NULL UNIQUE
);

CREATE TABLE product_ingredients (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id BIGINT REFERENCES product_variants(id) ON DELETE CASCADE,
  ingredient_id BIGINT NOT NULL REFERENCES ingredients(id),
  position INTEGER,
  function TEXT,
  amount_label TEXT,
  is_allergen BOOLEAN NOT NULL DEFAULT FALSE,
  evidence_strength TEXT NOT NULL DEFAULT 'moderate'
);

CREATE TABLE sources (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  register_code TEXT UNIQUE,
  title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  source_type TEXT NOT NULL,
  url TEXT NOT NULL,
  published_date DATE,
  retrieved_date DATE,
  license_notes TEXT,
  update_frequency TEXT
);

CREATE TABLE source_documents (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_id BIGINT NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  doc_type TEXT,
  published_date DATE,
  notes TEXT
);

CREATE TABLE regulatory_actions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  regulator_id BIGINT NOT NULL REFERENCES regulators(id),
  source_id BIGINT NOT NULL REFERENCES sources(id),
  source_document_id BIGINT REFERENCES source_documents(id),
  event_group TEXT,
  action_type TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  jurisdiction TEXT NOT NULL,
  scope_level TEXT NOT NULL,
  effective_date DATE,
  published_date DATE,
  status TEXT NOT NULL DEFAULT 'active',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  last_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE affected_products (
  action_id BIGINT NOT NULL REFERENCES regulatory_actions(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id BIGINT REFERENCES product_variants(id) ON DELETE CASCADE,
  note TEXT,
  PRIMARY KEY (action_id, product_id, variant_id)
);

CREATE TABLE affected_ingredients (
  action_id BIGINT NOT NULL REFERENCES regulatory_actions(id) ON DELETE CASCADE,
  ingredient_id BIGINT NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  note TEXT,
  PRIMARY KEY (action_id, ingredient_id)
);

CREATE TABLE affected_batches (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  action_id BIGINT NOT NULL REFERENCES regulatory_actions(id) ON DELETE CASCADE,
  variant_id BIGINT REFERENCES product_variants(id) ON DELETE CASCADE,
  batch_code TEXT,
  description TEXT
);

CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE evidence_records (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  claim_type TEXT NOT NULL,
  claim_text TEXT NOT NULL,
  action_id BIGINT REFERENCES regulatory_actions(id),
  product_id BIGINT REFERENCES products(id),
  ingredient_id BIGINT REFERENCES ingredients(id),
  source_id BIGINT NOT NULL REFERENCES sources(id),
  source_document_id BIGINT REFERENCES source_documents(id),
  evidence_strength TEXT NOT NULL DEFAULT 'strong',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  reviewed_by BIGINT REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_profiles (
  user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT,
  city TEXT,
  preferences_json JSONB
);

CREATE TABLE admin_roles (
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  granted_by BIGINT,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE saved_products (
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE user_submissions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT REFERENCES users(id),
  submission_type TEXT NOT NULL,
  payload_json JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ,
  resolved_by BIGINT REFERENCES users(id),
  resolution_note TEXT
);

CREATE TABLE review_tasks (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subject_type TEXT NOT NULL,
  subject_id BIGINT NOT NULL,
  assigned_to BIGINT REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'open',
  priority INTEGER NOT NULL DEFAULT 3,
  due_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE data_import_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_id BIGINT REFERENCES sources(id),
  import_type TEXT NOT NULL,
  record_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed',
  performed_by BIGINT REFERENCES users(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  action TEXT NOT NULL,
  before_json JSONB,
  after_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE quantum_runs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  run_key TEXT NOT NULL UNIQUE,
  algorithm TEXT NOT NULL,
  simulator TEXT NOT NULL,
  qubits INTEGER,
  p_layers INTEGER,
  shots INTEGER,
  seed INTEGER,
  metrics_json JSONB,
  result_json JSONB,
  notes TEXT,
  executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE INDEX idx_barcodes_code ON barcodes(code);
CREATE INDEX idx_ing_name ON ingredients(name);
CREATE INDEX idx_actions_type ON regulatory_actions(action_type);
CREATE INDEX idx_evidence_product ON evidence_records(product_id);
CREATE INDEX idx_evidence_ingredient ON evidence_records(ingredient_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);

-- Row Level Security: user-owned tables are private to their owner.
ALTER TABLE saved_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY saved_products_owner ON saved_products
  USING (user_id = (auth.uid()::text)::bigint) WITH CHECK (user_id = (auth.uid()::text)::bigint);

ALTER TABLE user_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY submissions_owner ON user_submissions
  USING (user_id IS NULL OR user_id = (auth.uid()::text)::bigint);
