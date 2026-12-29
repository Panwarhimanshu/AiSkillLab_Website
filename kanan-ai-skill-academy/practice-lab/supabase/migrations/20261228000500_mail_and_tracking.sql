-- Email practice, a readable activity log, and export to a learning record store.
BEGIN;
ALTER TABLE academy_lab_poc.sessions ADD COLUMN app text NOT NULL DEFAULT 'sheets' CHECK(app IN ('sheets','mail') AND (app='sheets' OR mode='interactive'));
ALTER TABLE academy_lab_poc.events DROP CONSTRAINT events_event_type_check;
ALTER TABLE academy_lab_poc.events ADD CONSTRAINT events_event_type_check CHECK(event_type IN
 ('task_focus','hint_requested','submit_clicked','heartbeat','viewer_connected','viewer_disconnected','session_state','sheet_edit','hint_shown','task_passed','task_attempted'));
ALTER TABLE academy_lab_poc.events ADD COLUMN exported_at timestamptz;
CREATE INDEX events_unexported ON academy_lab_poc.events(received_at) WHERE exported_at IS NULL AND event_type<>'heartbeat';
GRANT UPDATE(exported_at) ON academy_lab_poc.events TO academy_lab_runtime;
INSERT INTO academy_lab_poc.task_revisions(task_id,revision,title,rubric) VALUES
('EM_STAR_01',1,'Star an important email','{"kind":"mail_star"}'),
('EM_REPLY_02',1,'Reply to an email','{"kind":"mail_reply"}'),
('EM_SEND_03',1,'Write a new email','{"kind":"mail_send"}'),
('EM_LABEL_04',1,'Organise with a label','{"kind":"mail_label"}'),
('EM_ARCHIVE_05',1,'Archive a newsletter','{"kind":"mail_move"}'),
('EM_SPAM_06',1,'Report a suspicious email','{"kind":"mail_move"}');
COMMIT;
