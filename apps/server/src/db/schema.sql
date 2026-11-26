CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  CREATE TYPE plan_status AS ENUM ('proposed', 'approved', 'rejected', 'provisioned', 'running', 'shipped');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE traffic_run_status AS ENUM ('running', 'completed', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_url TEXT NOT NULL,
  lighthouse_version TEXT NOT NULL,
  performance_score NUMERIC(4, 3),
  largest_contentful_paint_ms NUMERIC(10, 1),
  findings JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES scans(id),
  flag_name TEXT NOT NULL UNIQUE,
  hypothesis TEXT NOT NULL,
  rationale TEXT NOT NULL,
  variants JSONB NOT NULL,
  status plan_status NOT NULL DEFAULT 'proposed',
  flagsmith_feature_id INTEGER,
  flagsmith_experiment_id INTEGER,
  winning_variant_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_plans_scan_id ON plans(scan_id);

CREATE TABLE IF NOT EXISTS approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES plans(id),
  action TEXT NOT NULL CHECK (action IN ('approve_plan', 'reject_plan', 'start_experiment', 'ship_winner')),
  approved_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_approvals_plan_id ON approvals(plan_id);

CREATE TABLE IF NOT EXISTS traffic_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES plans(id),
  requested_visitors INTEGER NOT NULL CHECK (requested_visitors > 0),
  completed_visitors INTEGER NOT NULL DEFAULT 0,
  failed_visitors INTEGER NOT NULL DEFAULT 0,
  status traffic_run_status NOT NULL DEFAULT 'running',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_traffic_runs_plan_id ON traffic_runs(plan_id);

CREATE TABLE IF NOT EXISTS visits (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  traffic_run_id UUID NOT NULL REFERENCES traffic_runs(id),
  identity TEXT NOT NULL,
  variant_key TEXT NOT NULL,
  largest_contentful_paint_ms NUMERIC(10, 1) NOT NULL,
  added_to_cart BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visits_traffic_run_id ON visits(traffic_run_id);
