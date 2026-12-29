-- Real Gmail for approved test accounts, connected separately from Google Sheets.
BEGIN;
ALTER TABLE academy_lab_poc.sessions DROP CONSTRAINT sessions_mode_check;
ALTER TABLE academy_lab_poc.sessions ADD CONSTRAINT sessions_mode_check CHECK(mode IN ('official','remote','interactive','gmail'));
ALTER TABLE academy_lab_poc.sessions DROP CONSTRAINT IF EXISTS sessions_app_check;
ALTER TABLE academy_lab_poc.sessions DROP CONSTRAINT IF EXISTS sessions_check4;
ALTER TABLE academy_lab_poc.sessions ADD CONSTRAINT sessions_app_mode CHECK(app IN ('sheets','mail') AND (CASE app WHEN 'mail' THEN mode IN ('interactive','gmail') ELSE mode<>'gmail' END));
ALTER TABLE academy_lab_poc.oauth_states ADD COLUMN purpose text NOT NULL DEFAULT 'sheets' CHECK(purpose IN ('sheets','gmail'));
CREATE TABLE academy_lab_poc.gmail_connections (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id),
  refresh_sealed text NOT NULL,
  address_sealed text NOT NULL, -- shown to its owner only
  status text NOT NULL CHECK(status IN ('active','revoked')),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE academy_lab_poc.gmail_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY runtime_only ON academy_lab_poc.gmail_connections TO academy_lab_runtime USING (true) WITH CHECK (true);
REVOKE ALL ON academy_lab_poc.gmail_connections FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON academy_lab_poc.gmail_connections TO academy_lab_runtime;
COMMIT;
