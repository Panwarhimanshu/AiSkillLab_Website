-- AI Skill Academy: additive, LOCAL/throwaway STAGING only.
-- Run as Supabase migration owner after auth.users exists.
-- Do not run a reset or this migration against live/staging data until reviewed.
BEGIN;
CREATE SCHEMA academy_lab_poc;
REVOKE ALL ON SCHEMA academy_lab_poc FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA academy_lab_poc REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='academy_lab_runtime') THEN
    CREATE ROLE academy_lab_runtime NOLOGIN NOINHERIT;
  END IF;
END $$;
GRANT USAGE ON SCHEMA academy_lab_poc TO academy_lab_runtime;

CREATE TABLE academy_lab_poc.entitlements (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  external_enrollment_id uuid, -- map to academy.enrollments only after discovery
  allowed boolean NOT NULL DEFAULT false,
  adult_test_participant boolean NOT NULL DEFAULT false,
  monitoring_allowed boolean NOT NULL DEFAULT false,
  policy_version text NOT NULL,
  notice_accepted_at timestamptz,
  CHECK (NOT monitoring_allowed OR (adult_test_participant AND notice_accepted_at IS NOT NULL))
);
CREATE TABLE academy_lab_poc.oauth_states (
  state_hash bytea PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  verifier_sealed text NOT NULL,
  browser_bind_hash bytea NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE academy_lab_poc.google_connections (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id),
  refresh_sealed text NOT NULL, -- AES-GCM envelope; secret key is NOT in DB
  key_version text NOT NULL,
  scope text NOT NULL,
  status text NOT NULL CHECK (status IN ('active','revoked')),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE academy_lab_poc.task_revisions (
  task_id text NOT NULL,
  revision integer NOT NULL CHECK(revision > 0),
  title text NOT NULL,
  rubric jsonb NOT NULL CHECK(jsonb_typeof(rubric)='object'),
  PRIMARY KEY(task_id,revision)
);
INSERT INTO academy_lab_poc.task_revisions VALUES
('GS_SUM_01',1,'Total revenue','{"kind":"formula","cell":"E2","function":"SUM","range":"B2:B5","expected":125000}'),
('GS_AVG_02',1,'Average revenue','{"kind":"formula","cell":"E3","function":"AVERAGE","range":"B2:B5","expected":31250}'),
('GS_MAX_03',1,'Highest revenue','{"kind":"formula","cell":"E4","function":"MAX","range":"B2:B5","expected":50000}'),
('GS_CHART_04',1,'Bar chart','{"kind":"chart","chartType":"BAR","domain":"A2:A5","series":"B2:B5"}'),
('GS_FORMAT_05',1,'Conditional formatting','{"kind":"conditional","range":"B2:B5","condition":"NUMBER_GREATER","threshold":30000}');
CREATE TABLE academy_lab_poc.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  idempotency_key uuid NOT NULL,
  lab_key text NOT NULL DEFAULT 'sheets-essentials-v1' CHECK(lab_key='sheets-essentials-v1'),
  mode text NOT NULL CHECK(mode IN ('official','remote')),
  status text NOT NULL CHECK(status IN ('requested','provisioning','active','ending','ended','failed','expired','review')),
  spreadsheet_id text UNIQUE,
  sheet_id integer,
  worker_ref text,
  created_at timestamptz NOT NULL DEFAULT now(),
  started_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (now()+interval '20 minutes'),
  ended_at timestamptz,
  UNIQUE(user_id,idempotency_key),
  UNIQUE(id,user_id),
  CHECK(spreadsheet_id IS NULL OR sheet_id IS NOT NULL),
  CHECK(status <> 'active' OR (spreadsheet_id IS NOT NULL AND started_at IS NOT NULL)),
  CHECK(status <> 'active' OR mode <> 'remote' OR worker_ref IS NOT NULL),
  CHECK(status NOT IN ('ended','expired') OR ended_at IS NOT NULL)
);
-- One active/provisioning lab per learner and ONE remote slot for this pilot.
CREATE UNIQUE INDEX lab_one_open_user ON academy_lab_poc.sessions(user_id)
 WHERE status IN ('requested','provisioning','active','ending','review');
CREATE UNIQUE INDEX lab_one_remote_slot ON academy_lab_poc.sessions(mode)
 WHERE mode='remote' AND status IN ('requested','provisioning','active','ending','review');
CREATE INDEX lab_session_expiry ON academy_lab_poc.sessions(expires_at)
 WHERE status IN ('requested','provisioning','active','ending','review');
CREATE TABLE academy_lab_poc.viewer_tickets (
  ticket_hash bytea PRIMARY KEY,
  session_id uuid NOT NULL,
  user_id uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  FOREIGN KEY(session_id,user_id) REFERENCES academy_lab_poc.sessions(id,user_id)
);
CREATE TABLE academy_lab_poc.events (
  event_id uuid PRIMARY KEY,
  session_id uuid NOT NULL,
  user_id uuid NOT NULL,
  task_id text,
  event_type text NOT NULL CHECK(event_type IN ('task_focus','hint_requested','submit_clicked','heartbeat','viewer_connected','viewer_disconnected','session_state')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(metadata)='object' AND octet_length(metadata::text)<=1024),
  received_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- Derived server-side, never accepted from browser.
  active_ms integer NOT NULL DEFAULT 0 CHECK(active_ms BETWEEN 0 AND 15000),
  FOREIGN KEY(session_id,user_id) REFERENCES academy_lab_poc.sessions(id,user_id)
);
CREATE INDEX events_session_time ON academy_lab_poc.events(session_id,received_at);
CREATE UNIQUE INDEX events_heartbeat_single_interval ON academy_lab_poc.events(session_id,(date_trunc('minute',received_at AT TIME ZONE 'UTC')),((floor(extract(second from received_at AT TIME ZONE 'UTC'))::int)/15))
 WHERE event_type='heartbeat';
CREATE TABLE academy_lab_poc.attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL,
  user_id uuid NOT NULL,
  task_id text NOT NULL,
  rubric_revision integer NOT NULL DEFAULT 1,
  attempt_no integer NOT NULL CHECK(attempt_no>0),
  idempotency_key uuid NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(session_id,task_id,attempt_no),
  UNIQUE(session_id,idempotency_key),
  UNIQUE(id,rubric_revision),
  FOREIGN KEY(session_id,user_id) REFERENCES academy_lab_poc.sessions(id,user_id),
  FOREIGN KEY(task_id,rubric_revision) REFERENCES academy_lab_poc.task_revisions(task_id,revision)
);
CREATE TABLE academy_lab_poc.validation_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id uuid NOT NULL UNIQUE REFERENCES academy_lab_poc.attempts(id),
  status text NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','running','retry','completed','review','dead_letter')),
  run_count integer NOT NULL DEFAULT 0 CHECK(run_count BETWEEN 0 AND 3),
  lease_token uuid,
  lease_until timestamptz,
  next_run_at timestamptz NOT NULL DEFAULT now(),
  error_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK((status='running') = (lease_token IS NOT NULL AND lease_until IS NOT NULL))
);
CREATE INDEX validation_claim_idx ON academy_lab_poc.validation_jobs(next_run_at,created_at) WHERE status IN ('queued','retry');
CREATE INDEX validation_lease_idx ON academy_lab_poc.validation_jobs(lease_until) WHERE status='running';
CREATE TABLE academy_lab_poc.results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id uuid NOT NULL,
  rubric_revision integer NOT NULL,
  status text NOT NULL CHECK(status IN ('passed','failed','review','unavailable')),
  score integer CHECK(score BETWEEN 0 AND 100),
  reason_code text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(evidence)='object' AND octet_length(evidence::text)<=4096),
  evidence_read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(attempt_id,rubric_revision) REFERENCES academy_lab_poc.attempts(id,rubric_revision),
  UNIQUE(attempt_id,rubric_revision),
  CHECK((status IN ('passed','failed') AND score IS NOT NULL AND evidence_read_at IS NOT NULL)
     OR (status IN ('review','unavailable') AND score IS NULL)),
  CHECK((status <> 'passed' OR score=100) AND (status <> 'failed' OR score=0))
);
CREATE TABLE academy_lab_poc.grade_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  result_id uuid NOT NULL UNIQUE REFERENCES academy_lab_poc.results(id),
  idempotency_key uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','mock_ack','error')),
  created_at timestamptz NOT NULL DEFAULT now(),
  acknowledged_at timestamptz
);
-- Every table is private and RLS-enabled. The trusted runtime is the only
-- app role permitted by policy; all end-user ownership checks happen inside Node.
-- Do not expose this schema through PostgREST; do not put its login in React or n8n.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['entitlements','oauth_states','google_connections','task_revisions','sessions','viewer_tickets','events','attempts','validation_jobs','results','grade_outbox'] LOOP
    EXECUTE format('ALTER TABLE academy_lab_poc.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('CREATE POLICY runtime_only ON academy_lab_poc.%I TO academy_lab_runtime USING (true) WITH CHECK (true)',t);
  END LOOP;
END $$;
GRANT SELECT ON ALL TABLES IN SCHEMA academy_lab_poc TO academy_lab_runtime;
GRANT INSERT, DELETE ON academy_lab_poc.oauth_states, academy_lab_poc.viewer_tickets TO academy_lab_runtime;
GRANT UPDATE ON academy_lab_poc.viewer_tickets TO academy_lab_runtime;
GRANT INSERT, UPDATE, DELETE ON academy_lab_poc.google_connections TO academy_lab_runtime;
GRANT INSERT, UPDATE ON academy_lab_poc.sessions,academy_lab_poc.validation_jobs,academy_lab_poc.grade_outbox TO academy_lab_runtime;
GRANT INSERT ON academy_lab_poc.events, academy_lab_poc.attempts, academy_lab_poc.results TO academy_lab_runtime;

COMMIT;
-- Admin creates a dedicated LOGIN role separately, grants academy_lab_runtime,
-- and stores a random password in the Node secret store; grant role with INHERIT.
-- No production data or provider credentials included.
