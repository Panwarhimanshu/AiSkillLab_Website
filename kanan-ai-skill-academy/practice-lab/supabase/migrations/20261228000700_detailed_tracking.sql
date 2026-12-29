-- Menu, toolbar, shortcut, click and key-count tracking, plus keys for the browser tracker.
BEGIN;
ALTER TABLE academy_lab_poc.events DROP CONSTRAINT events_event_type_check;
ALTER TABLE academy_lab_poc.events ADD CONSTRAINT events_event_type_check CHECK(event_type IN
 ('task_focus','hint_requested','submit_clicked','heartbeat','viewer_connected','viewer_disconnected','session_state','sheet_edit','hint_shown','task_passed','task_attempted','ui_action'));
CREATE TABLE academy_lab_poc.tracker_keys (
  key_hash bytea PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE academy_lab_poc.tracker_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY runtime_only ON academy_lab_poc.tracker_keys TO academy_lab_runtime USING (true) WITH CHECK (true);
REVOKE ALL ON academy_lab_poc.tracker_keys FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON academy_lab_poc.tracker_keys TO academy_lab_runtime;
COMMIT;
