BEGIN;
ALTER TABLE academy_lab_poc.sessions ADD COLUMN seeded_at timestamptz;
COMMIT;
