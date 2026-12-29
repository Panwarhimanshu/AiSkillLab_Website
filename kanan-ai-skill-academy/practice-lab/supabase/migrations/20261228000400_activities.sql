-- Instructor-made activities. Published content is immutable, so old results keep their meaning.
BEGIN;
ALTER TABLE academy_lab_poc.entitlements ADD COLUMN instructor boolean NOT NULL DEFAULT false;
CREATE TABLE academy_lab_poc.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK(length(title) BETWEEN 1 AND 100),
  data jsonb NOT NULL CHECK(jsonb_typeof(data)='array'),
  task_ids text[] NOT NULL CHECK(cardinality(task_ids) BETWEEN 1 AND 12),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz
);
ALTER TABLE academy_lab_poc.sessions ADD COLUMN assignment_id uuid REFERENCES academy_lab_poc.assignments(id);
ALTER TABLE academy_lab_poc.assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY runtime_only ON academy_lab_poc.assignments TO academy_lab_runtime USING (true) WITH CHECK (true);
REVOKE ALL ON academy_lab_poc.assignments FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE(archived_at) ON academy_lab_poc.assignments TO academy_lab_runtime;
GRANT INSERT ON academy_lab_poc.task_revisions TO academy_lab_runtime;
COMMIT;
