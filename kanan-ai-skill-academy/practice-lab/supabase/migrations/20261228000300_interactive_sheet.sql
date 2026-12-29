-- Interactive lab: a sheet hosted in a server-side headless browser, checked automatically.
BEGIN;
ALTER TABLE academy_lab_poc.sessions DROP CONSTRAINT sessions_mode_check;
ALTER TABLE academy_lab_poc.sessions ADD CONSTRAINT sessions_mode_check CHECK(mode IN ('official','remote','interactive'));
ALTER TABLE academy_lab_poc.events DROP CONSTRAINT events_event_type_check;
ALTER TABLE academy_lab_poc.events ADD CONSTRAINT events_event_type_check CHECK(event_type IN
 ('task_focus','hint_requested','submit_clicked','heartbeat','viewer_connected','viewer_disconnected','session_state','sheet_edit','hint_shown','task_passed'));
-- Saved workbook, so a closed tab or restarted server resumes where the learner stopped.
CREATE TABLE academy_lab_poc.sheet_states (
  session_id uuid PRIMARY KEY REFERENCES academy_lab_poc.sessions(id),
  state jsonb NOT NULL CHECK(jsonb_typeof(state)='object' AND octet_length(state::text)<=2000000),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE academy_lab_poc.sheet_states ENABLE ROW LEVEL SECURITY;
CREATE POLICY runtime_only ON academy_lab_poc.sheet_states TO academy_lab_runtime USING (true) WITH CHECK (true);
REVOKE ALL ON academy_lab_poc.sheet_states FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON academy_lab_poc.sheet_states TO academy_lab_runtime;
COMMIT;
