-- psql on the disposable development database only, after migrations.
\set ON_ERROR_STOP on
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='academy_lab_api') THEN
    CREATE ROLE academy_lab_api LOGIN INHERIT;
  END IF;
END $$;
GRANT academy_lab_runtime TO academy_lab_api;
-- psql prompts interactively for password, not recorded in the migration/source.
\password academy_lab_api
