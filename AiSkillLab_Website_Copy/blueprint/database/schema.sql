-- ===================================================================
-- LEARNING ACADEMY: database schema
-- PostgreSQL 18 or newer (uses uuidv7()). Extensions: citext, vector.
--
-- Thirteen domains, one PostgreSQL schema each:
--   identity     who someone is, how they prove it, what staff may do
--   privacy      notices, consent ledger, data requests, retention rules
--   catalog      courses, levels, exercises, falcon lines, media
--   profiling    the questionnaire and the suggestions it leads to
--   learning     free levels, points, enrolments, lessons, assessments, projects
--   commerce     prices, orders, payments, receipts, refunds
--   certification  certificates and exceptions
--   crm          contacts, leads, call requests, interest in upcoming courses
--   messaging    templates, messages, delivery results
--   integration  connectors, outbox, deliveries, incoming webhooks
--   ai           prompts, conversations, model runs, search index, reviews
--   ops          audit log, feature flags, scheduled job runs
--   api          functions the application calls for rules that must never be skipped
--
-- Rules that hold everywhere
--   * Times are timestamptz in UTC. Calendar days use the learner's time zone.
--   * Contact details are encrypted by the application (*_enc) and found by keyed hash (*_hash).
--   * Codes and tokens are stored only as hashes.
--   * Ledgers (consent, points, lead events, audit) are append-only.
--   * Learner-owned rows are protected by row level security.
-- ===================================================================

CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS vector;

CREATE SCHEMA identity;
CREATE SCHEMA privacy;
CREATE SCHEMA catalog;
CREATE SCHEMA profiling;
CREATE SCHEMA learning;
CREATE SCHEMA commerce;
CREATE SCHEMA certification;
CREATE SCHEMA crm;
CREATE SCHEMA messaging;
CREATE SCHEMA integration;
CREATE SCHEMA ai;
CREATE SCHEMA ops;
CREATE SCHEMA api;

-- ---------- shared helpers ----------
CREATE FUNCTION ops.touch() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;

CREATE FUNCTION ops.refuse_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION '% is append-only', TG_TABLE_SCHEMA || '.' || TG_TABLE_NAME USING ERRCODE = 'insufficient_privilege'; END $$;

-- ===================================================================
-- IDENTITY
-- ===================================================================
CREATE TABLE identity.users (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  kind         text NOT NULL CHECK (kind IN ('learner', 'staff')),
  display_name text NOT NULL DEFAULT 'New learner' CHECK (length(display_name) BETWEEN 1 AND 80),
  locale       text NOT NULL DEFAULT 'en-IN',
  time_zone    text NOT NULL DEFAULT 'Asia/Kolkata',
  status       text NOT NULL DEFAULT 'registering' CHECK (status IN ('registering', 'awaiting_guardian', 'active', 'locked', 'erased')),
  profile_done_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  erased_at    timestamptz,
  CHECK ((status = 'erased') = (erased_at IS NOT NULL))
);
COMMENT ON TABLE identity.users IS 'One row per person with a profile, learner or staff';

CREATE TABLE identity.user_contacts (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id     uuid NOT NULL REFERENCES identity.users ON DELETE CASCADE,
  channel     text NOT NULL CHECK (channel IN ('email', 'phone')),
  value_enc   bytea NOT NULL,
  value_hash  bytea NOT NULL,
  value_hint  text NOT NULL,
  key_version smallint NOT NULL DEFAULT 1,
  verified_at timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, channel)
);
-- One profile per email. A phone may be shared, for example inside a family.
CREATE UNIQUE INDEX user_contacts_one_email ON identity.user_contacts (value_hash) WHERE channel = 'email';
CREATE INDEX user_contacts_phone ON identity.user_contacts (value_hash) WHERE channel = 'phone';
COMMENT ON TABLE identity.user_contacts IS 'Confirmed email and phone, encrypted, with a masked hint for display';

CREATE TABLE identity.logins (
  provider   text NOT NULL CHECK (provider IN ('google')),
  subject    text NOT NULL,
  user_id    uuid NOT NULL REFERENCES identity.users ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (provider, subject),
  UNIQUE (user_id, provider)
);
COMMENT ON TABLE identity.logins IS 'Google accounts linked to a profile. Email and mobile codes need no row here';

CREATE TABLE identity.verifications (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  purpose      text NOT NULL CHECK (purpose IN ('join', 'login', 'add_contact', 'change_contact', 'guardian', 'call')),
  payload_enc  bytea,
  step         text NOT NULL CHECK (step IN ('email', 'phone')),
  contact_hash bytea NOT NULL,
  code_hash    bytea,
  tries        smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 5),
  sends        smallint NOT NULL DEFAULT 1 CHECK (sends BETWEEN 1 AND 5),
  sent_at      timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL DEFAULT now() + interval '10 minutes',
  completed_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX verifications_expiry ON identity.verifications (expires_at) WHERE completed_at IS NULL;
COMMENT ON TABLE identity.verifications IS 'One-time code checks in progress. code_hash is empty when a sign-in email has no profile, so both cases look alike';

CREATE TABLE identity.sessions (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id      uuid NOT NULL REFERENCES identity.users ON DELETE CASCADE,
  token_hash   bytea NOT NULL UNIQUE,
  user_agent   text,
  ip_hash      bytea,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,
  revoked_at   timestamptz
);
CREATE INDEX sessions_by_user ON identity.sessions (user_id) WHERE revoked_at IS NULL;
CREATE INDEX sessions_expiry ON identity.sessions (expires_at);
COMMENT ON TABLE identity.sessions IS 'Signed-in devices. Revoking a row signs that device out';

CREATE TABLE identity.branches (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  name       text NOT NULL UNIQUE,
  city       text NOT NULL,
  cities     text[] NOT NULL DEFAULT '{}',
  phone      text,
  is_default boolean NOT NULL DEFAULT false,
  is_active  boolean NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX branches_one_default ON identity.branches (is_default) WHERE is_default;
COMMENT ON TABLE identity.branches IS 'Offices that receive leads. cities lists the places an office covers';

CREATE TABLE identity.staff (
  user_id     uuid PRIMARY KEY REFERENCES identity.users,
  sso_subject text NOT NULL UNIQUE,
  work_email  citext NOT NULL UNIQUE,
  branch_id   uuid REFERENCES identity.branches,
  is_active   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE identity.staff IS 'Employees. They sign in with company single sign-on, never with a one-time code';

CREATE TABLE identity.roles (
  code        text PRIMARY KEY,
  description text NOT NULL
);
CREATE TABLE identity.permissions (
  code        text PRIMARY KEY,
  description text NOT NULL
);
CREATE TABLE identity.role_permissions (
  role_code       text REFERENCES identity.roles ON DELETE CASCADE,
  permission_code text REFERENCES identity.permissions ON DELETE CASCADE,
  PRIMARY KEY (role_code, permission_code)
);
CREATE TABLE identity.staff_roles (
  staff_id   uuid REFERENCES identity.staff ON DELETE CASCADE,
  role_code  text REFERENCES identity.roles,
  granted_by uuid REFERENCES identity.staff,
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (staff_id, role_code)
);
COMMENT ON TABLE identity.roles IS 'Counsellor, manager, trainer, Academy Head, administrator, Operations Head, Super Admin, privacy officer';
COMMENT ON TABLE identity.permissions IS 'Single actions a staff API call can require';
COMMENT ON TABLE identity.role_permissions IS 'Which role holds which permission';
COMMENT ON TABLE identity.staff_roles IS 'Which employee holds which role, and who gave it';

-- ===================================================================
-- CATALOG
-- ===================================================================
CREATE TABLE catalog.media (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  kind        text NOT NULL CHECK (kind IN ('logo', 'image', 'pose', 'audio', 'video')),
  storage_key text NOT NULL UNIQUE,
  mime        text NOT NULL,
  bytes       bigint NOT NULL CHECK (bytes > 0),
  sha256      bytea NOT NULL UNIQUE,
  alt_text    text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE catalog.media IS 'Files in object storage: logos, falcon poses, audio';

CREATE TABLE catalog.categories (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  description text NOT NULL,
  color       text NOT NULL CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  position    smallint NOT NULL
);
COMMENT ON TABLE catalog.categories IS 'The four learning categories';

CREATE TABLE catalog.courses (
  id                 uuid PRIMARY KEY DEFAULT uuidv7(),
  category_id        uuid NOT NULL REFERENCES catalog.categories,
  slug               text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{1,60}$'),
  title              text NOT NULL,
  brand_color        text NOT NULL CHECK (brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  logo_id            uuid REFERENCES catalog.media,
  status             text NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'retired')),
  current_version_id uuid,
  first_opened_at    timestamptz,
  position           smallint NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX courses_by_category ON catalog.courses (category_id, position);
COMMENT ON TABLE catalog.courses IS 'The stable identity of a course. Its text lives in versions';

CREATE TABLE catalog.course_versions (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  course_id     uuid NOT NULL REFERENCES catalog.courses,
  version       integer NOT NULL,
  state         text NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'in_review', 'returned', 'published', 'archived')),
  highlight     text NOT NULL,
  promo         text NOT NULL,
  description   text NOT NULL,
  difficulty    text NOT NULL,
  outcomes      text[] NOT NULL,
  audience      text[] NOT NULL DEFAULT '{}',
  prerequisites text,
  created_by    uuid REFERENCES identity.staff,
  approved_by   uuid REFERENCES identity.staff,
  published_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, version),
  UNIQUE (course_id, id),
  CHECK (state <> 'published' OR (approved_by IS NOT NULL AND published_at IS NOT NULL)),
  CHECK (approved_by IS NULL OR approved_by <> created_by)
);
CREATE UNIQUE INDEX course_versions_one_live ON catalog.course_versions (course_id) WHERE state = 'published';
ALTER TABLE catalog.courses ADD FOREIGN KEY (id, current_version_id) REFERENCES catalog.course_versions (course_id, id);
COMMENT ON TABLE catalog.course_versions IS 'Course text by version. A second person must approve before it is published';

CREATE TABLE catalog.levels (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  version_id   uuid NOT NULL REFERENCES catalog.course_versions ON DELETE CASCADE,
  course_id    uuid NOT NULL REFERENCES catalog.courses,
  number       smallint NOT NULL CHECK (number BETWEEN 1 AND 200),
  kind         text NOT NULL CHECK (kind IN ('teach', 'practice', 'challenge')),
  access       text NOT NULL CHECK (access IN ('open', 'profile')),
  title        text NOT NULL,
  description  text NOT NULL,
  teach_line   text,
  points       smallint NOT NULL DEFAULT 10 CHECK (points >= 0),
  draw_from    smallint[] NOT NULL DEFAULT '{}',
  draw_count   smallint,
  UNIQUE (version_id, number),
  CHECK (kind <> 'teach' OR teach_line IS NOT NULL),
  CHECK (kind = 'teach' OR cardinality(draw_from) > 0)
);
COMMENT ON TABLE catalog.levels IS 'Steps on a course path. access decides the gate: open to all, or needs a confirmed profile';
COMMENT ON COLUMN catalog.levels.draw_from IS 'Practice levels draw their exercises from these level numbers';

CREATE TABLE catalog.exercises (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  level_id   uuid NOT NULL REFERENCES catalog.levels ON DELETE CASCADE,
  position   smallint NOT NULL,
  type       text NOT NULL CHECK (type IN ('pick', 'fill', 'build', 'order', 'match')),
  question   text NOT NULL,
  body       jsonb NOT NULL,
  answer_key jsonb NOT NULL,
  why        text,
  UNIQUE (level_id, position),
  CHECK (CASE type
    WHEN 'match' THEN jsonb_typeof(body -> 'left') = 'array' AND jsonb_typeof(body -> 'right') = 'array'
    WHEN 'build' THEN jsonb_typeof(body -> 'tiles') = 'array'
    WHEN 'order' THEN jsonb_typeof(body -> 'tiles') = 'array'
    ELSE jsonb_typeof(body -> 'options') = 'array' END),
  CHECK (type <> 'fill' OR question LIKE '%\_\_\_%')
);
COMMENT ON TABLE catalog.exercises IS 'Five exercise types. answer_key never leaves the server before the learner has answered';

CREATE TABLE catalog.falcon_lines (
  id        uuid PRIMARY KEY DEFAULT uuidv7(),
  course_id uuid REFERENCES catalog.courses ON DELETE CASCADE,
  moment    text NOT NULL CHECK (moment IN ('greet', 'praise', 'comfort', 'halfway', 'finished', 'gate', 'welcome_back')),
  text      text NOT NULL,
  pose      text NOT NULL DEFAULT 'nod' CHECK (pose IN ('hello', 'nod', 'cheer', 'proud', 'shrug')),
  audio_id  uuid REFERENCES catalog.media,
  is_active boolean NOT NULL DEFAULT true
);
CREATE INDEX falcon_lines_lookup ON catalog.falcon_lines (moment, course_id) WHERE is_active;
COMMENT ON TABLE catalog.falcon_lines IS 'What the mascot says. Without a course the line fits everywhere';

CREATE TABLE catalog.translations (
  entity_type text NOT NULL CHECK (entity_type IN ('category', 'course_version', 'level', 'lesson', 'project', 'exercise', 'falcon_line', 'question', 'option')),
  entity_id   uuid NOT NULL,
  field       text NOT NULL,
  locale      text NOT NULL,
  text        text NOT NULL,
  reviewed_by uuid REFERENCES identity.staff,
  PRIMARY KEY (entity_type, entity_id, field, locale)
);
COMMENT ON TABLE catalog.translations IS 'Hindi and other languages, one field per row. A version needs its Hindi texts before review';

-- ===================================================================
-- LEARNING: a learner exists before a profile does
-- ===================================================================
CREATE TABLE learning.learners (
  id                uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id           uuid UNIQUE REFERENCES identity.users ON DELETE CASCADE,
  merged_into       uuid REFERENCES learning.learners ON DELETE CASCADE,
  goal              text,
  role              text,
  areas             text[] NOT NULL DEFAULT '{}',
  daily_levels      smallint NOT NULL DEFAULT 1 CHECK (daily_levels BETWEEN 1 AND 20),
  quiet_moment      text CHECK (quiet_moment IN ('morning', 'afternoon', 'evening', 'varies')),
  age_band          text CHECK (age_band IN ('under_18', '18_plus')),
  current_course_id uuid REFERENCES catalog.courses,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (merged_into IS NULL OR user_id IS NULL)
);
COMMENT ON TABLE learning.learners IS 'The learning identity. user_id is empty until someone creates a profile, then progress carries over';

CREATE TABLE identity.visitors (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  learner_id    uuid NOT NULL REFERENCES learning.learners ON DELETE CASCADE,
  token_hash    bytea NOT NULL UNIQUE,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX visitors_by_learner ON identity.visitors (learner_id);
CREATE INDEX visitors_idle ON identity.visitors (last_seen_at);
COMMENT ON TABLE identity.visitors IS 'A browser without a sign-in, remembered by a random cookie so progress survives a refresh';

CREATE TABLE learning.course_progress (
  learner_id    uuid REFERENCES learning.learners ON DELETE CASCADE,
  course_id     uuid REFERENCES catalog.courses,
  highest_level smallint NOT NULL DEFAULT 0,
  start_answer  text,
  started_at    timestamptz NOT NULL DEFAULT now(),
  last_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (learner_id, course_id)
);
COMMENT ON TABLE learning.course_progress IS 'Where someone is in each course. highest_level only ever rises';

CREATE TABLE learning.level_runs (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  learner_id   uuid NOT NULL REFERENCES learning.learners ON DELETE CASCADE,
  course_id    uuid NOT NULL REFERENCES catalog.courses,
  level_id     uuid NOT NULL REFERENCES catalog.levels,
  level_number smallint NOT NULL,
  exercise_ids uuid[] NOT NULL,
  first_try    smallint NOT NULL DEFAULT 0,
  started_at   timestamptz NOT NULL DEFAULT now(),
  finished_at  timestamptz
);
CREATE INDEX level_runs_by_learner ON learning.level_runs (learner_id, started_at DESC);
COMMENT ON TABLE learning.level_runs IS 'One play of one level, with the exercises that were dealt';

CREATE TABLE learning.attempts (
  id          uuid NOT NULL DEFAULT uuidv7(),
  run_id      uuid NOT NULL,
  learner_id  uuid NOT NULL,
  exercise_id uuid NOT NULL,
  answer      jsonb NOT NULL,
  is_correct  boolean NOT NULL,
  try_number  smallint NOT NULL,
  took_ms     integer CHECK (took_ms >= 0),
  answered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (answered_at, id)
) PARTITION BY RANGE (answered_at);
CREATE TABLE learning.attempts_default PARTITION OF learning.attempts DEFAULT;
CREATE INDEX attempts_by_run ON learning.attempts (run_id);
CREATE INDEX attempts_by_exercise ON learning.attempts (exercise_id, is_correct);
COMMENT ON TABLE learning.attempts IS 'Every answer. The largest table, so it is split by month and old months move to cheap storage';

CREATE TABLE learning.points (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  learner_id uuid NOT NULL REFERENCES learning.learners ON DELETE CASCADE,
  run_id     uuid NOT NULL REFERENCES learning.level_runs ON DELETE CASCADE,
  reason     text NOT NULL CHECK (reason IN ('level', 'repeat', 'perfect')),
  points     smallint NOT NULL CHECK (points > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (run_id, reason)
);
CREATE INDEX points_by_learner ON learning.points (learner_id);
COMMENT ON TABLE learning.points IS 'Points ledger. A total is always a sum, and a run can never pay twice';

CREATE TABLE learning.daily_activity (
  learner_id uuid REFERENCES learning.learners ON DELETE CASCADE,
  day        date,
  levels     smallint NOT NULL DEFAULT 0,
  points     integer NOT NULL DEFAULT 0,
  PRIMARY KEY (learner_id, day)
);
COMMENT ON TABLE learning.daily_activity IS 'One row per active day in the learner''s own time zone. Streaks and daily goals read this';

-- ===================================================================
-- PROFILING
-- ===================================================================
CREATE TABLE profiling.questionnaires (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  version      integer NOT NULL UNIQUE,
  state        text NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'archived')),
  published_at timestamptz
);
CREATE UNIQUE INDEX questionnaires_one_live ON profiling.questionnaires (state) WHERE state = 'published';
COMMENT ON TABLE profiling.questionnaires IS 'Versions of the opening questions';

CREATE TABLE profiling.questions (
  id               uuid PRIMARY KEY DEFAULT uuidv7(),
  questionnaire_id uuid NOT NULL REFERENCES profiling.questionnaires ON DELETE CASCADE,
  code             text NOT NULL,
  course_id        uuid REFERENCES catalog.courses,
  position         smallint NOT NULL,
  kind             text NOT NULL CHECK (kind IN ('single', 'multiple', 'course')),
  falcon_line      text NOT NULL,
  UNIQUE NULLS NOT DISTINCT (questionnaire_id, code, course_id)
);
COMMENT ON TABLE profiling.questions IS 'Goal, role, areas, course, course question, pace, quiet moment. course_id marks a course-specific question';

CREATE TABLE profiling.options (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  question_id uuid NOT NULL REFERENCES profiling.questions ON DELETE CASCADE,
  value       text NOT NULL,
  label       text NOT NULL,
  reply       text NOT NULL,
  position    smallint NOT NULL,
  UNIQUE (question_id, value)
);
COMMENT ON TABLE profiling.options IS 'Answers someone can choose, with the falcon''s reply to each';

CREATE TABLE profiling.option_courses (
  option_id uuid REFERENCES profiling.options ON DELETE CASCADE,
  course_id uuid REFERENCES catalog.courses ON DELETE CASCADE,
  weight    numeric(4,1) NOT NULL CHECK (weight > 0),
  PRIMARY KEY (option_id, course_id)
);
COMMENT ON TABLE profiling.option_courses IS 'How strongly an answer points to a course. Suggestions are the sum of these weights';

CREATE TABLE profiling.answers (
  learner_id  uuid REFERENCES learning.learners ON DELETE CASCADE,
  question_id uuid REFERENCES profiling.questions,
  option_id   uuid REFERENCES profiling.options,
  answered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (learner_id, question_id, option_id)
);
COMMENT ON TABLE profiling.answers IS 'What each learner chose. The current values are copied to learning.learners';

-- ===================================================================
-- PRIVACY
-- ===================================================================
CREATE TABLE privacy.notices (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  purpose      text NOT NULL CHECK (purpose IN ('terms', 'run_profile', 'contact_me', 'call_back', 'course_interest', 'usage_analytics', 'ai_tutor', 'guardian')),
  version      integer NOT NULL,
  locale       text NOT NULL,
  text         text NOT NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (purpose, version, locale)
);
COMMENT ON TABLE privacy.notices IS 'The exact wording people agreed to, by version and language';

CREATE TABLE privacy.consents (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  learner_id uuid NOT NULL,
  notice_id  uuid NOT NULL REFERENCES privacy.notices,
  purpose    text NOT NULL,
  granted    boolean NOT NULL,
  source     text NOT NULL CHECK (source IN ('join_form', 'profile_page', 'call_form', 'unsubscribe_link', 'staff_on_request', 'cookie_banner')),
  given_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX consents_current ON privacy.consents (learner_id, purpose, given_at DESC, id DESC);
CREATE TRIGGER consents_append_only BEFORE UPDATE OR DELETE ON privacy.consents FOR EACH ROW EXECUTE FUNCTION ops.refuse_change();
COMMENT ON TABLE privacy.consents IS 'Append-only. The newest row for a purpose is the current choice, the older ones are proof';

CREATE VIEW privacy.current_consents AS
  SELECT DISTINCT ON (learner_id, purpose) learner_id, purpose, granted, given_at, notice_id
  FROM privacy.consents ORDER BY learner_id, purpose, given_at DESC, id DESC;

CREATE TABLE privacy.guardian_consents (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id      uuid NOT NULL REFERENCES identity.users ON DELETE CASCADE,
  name_enc     bytea NOT NULL,
  contact_enc  bytea NOT NULL,
  contact_hash bytea NOT NULL,
  token_hash   bytea NOT NULL UNIQUE,
  notice_id    uuid NOT NULL REFERENCES privacy.notices,
  status       text NOT NULL DEFAULT 'asked' CHECK (status IN ('asked', 'given', 'declined', 'withdrawn')),
  method       text CHECK (method IN ('existing_verified_account', 'id_token_service', 'in_person')),
  evidence     text,
  asked_at     timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL DEFAULT now() + interval '7 days',
  given_at     timestamptz,
  ended_at     timestamptz,
  CHECK (status NOT IN ('given', 'withdrawn') OR num_nulls(method, evidence, given_at) = 0)
);
CREATE UNIQUE INDEX guardian_consents_one ON privacy.guardian_consents (user_id) WHERE status IN ('asked', 'given');
COMMENT ON TABLE privacy.guardian_consents IS 'Consent of a parent or guardian: asked, given, declined or withdrawn, how it was checked, and when';

CREATE TABLE privacy.requests (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id      uuid REFERENCES identity.users,
  kind         text NOT NULL CHECK (kind IN ('copy', 'correct', 'erase', 'complaint')),
  status       text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'waiting_period', 'done', 'refused')),
  details      text,
  handled_by   uuid REFERENCES identity.staff,
  due_at       timestamptz NOT NULL,
  completed_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX requests_open ON privacy.requests (due_at) WHERE status IN ('open', 'waiting_period');
COMMENT ON TABLE privacy.requests IS 'Requests to see, correct or erase personal data, and complaints, each with a deadline';

CREATE TABLE privacy.retention_rules (
  table_name text PRIMARY KEY,
  keep_for   interval NOT NULL,
  counted_from text NOT NULL,
  action     text NOT NULL CHECK (action IN ('delete', 'anonymise', 'archive')),
  reason     text NOT NULL
);
COMMENT ON TABLE privacy.retention_rules IS 'How long each kind of data is kept. The nightly clean-up reads this table';

-- ===================================================================
-- CRM
-- ===================================================================
CREATE TABLE crm.leads (
  id                 uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id            uuid UNIQUE REFERENCES identity.users,
  guest_phone_hash   bytea UNIQUE,
  kind               text NOT NULL DEFAULT 'contact' CHECK (kind IN ('contact', 'lead')),
  counted_at         timestamptz,
  stage              text NOT NULL DEFAULT 'new' CHECK (stage IN ('new', 'contacted', 'interested', 'enrolled', 'not_now', 'closed')),
  score              smallint NOT NULL DEFAULT 0 CHECK (score BETWEEN 0 AND 100),
  score_reasons      jsonb NOT NULL DEFAULT '[]',
  branch_id          uuid REFERENCES identity.branches,
  owner_id           uuid REFERENCES identity.staff,
  interest_course_id uuid REFERENCES catalog.courses,
  source             text NOT NULL DEFAULT 'website',
  attribution        jsonb NOT NULL DEFAULT '{}',
  next_step          text,
  next_step_at       timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(user_id, guest_phone_hash) = 1),
  CHECK ((kind = 'lead') = (counted_at IS NOT NULL))
);
CREATE INDEX leads_worklist ON crm.leads (branch_id, stage, score DESC);
CREATE INDEX leads_due ON crm.leads (owner_id, next_step_at) WHERE stage NOT IN ('enrolled', 'closed');
COMMENT ON TABLE crm.leads IS 'An active account is a contact. It becomes a lead when the CRM confirms a call request. Consent is read from the ledger, never stored here';

CREATE TABLE crm.lead_events (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  lead_id    uuid NOT NULL REFERENCES crm.leads ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('created', 'stage', 'owner', 'note', 'call', 'message', 'level', 'request', 'score')),
  details    jsonb NOT NULL DEFAULT '{}',
  staff_id   uuid REFERENCES identity.staff,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lead_events_timeline ON crm.lead_events (lead_id, created_at DESC);
CREATE TRIGGER lead_events_append_only BEFORE UPDATE ON crm.lead_events FOR EACH ROW EXECUTE FUNCTION ops.refuse_change();
COMMENT ON TABLE crm.lead_events IS 'The story of a lead in order: notes, calls, stage changes, finished levels';

CREATE TABLE crm.call_requests (
  id             uuid PRIMARY KEY DEFAULT uuidv7(),
  reference      text NOT NULL UNIQUE CHECK (reference ~ '^KA-[2-9A-HJ-NP-Z]{8}$'),
  user_id        uuid REFERENCES identity.users ON DELETE SET NULL,
  name           text NOT NULL,
  phone_enc      bytea NOT NULL,
  email_enc      bytea NOT NULL,
  phone_hash     bytea NOT NULL,
  email_hash     bytea NOT NULL,
  city           text NOT NULL,
  service        text NOT NULL,
  course_id      uuid REFERENCES catalog.courses,
  preferred_date date NOT NULL,
  preferred_slot text NOT NULL CHECK (preferred_slot IN ('morning', 'afternoon', 'evening')),
  status         text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'done', 'no_answer', 'cancelled')),
  confirmed_for  timestamptz,
  assigned_to    uuid REFERENCES identity.staff,
  notice_id      uuid NOT NULL REFERENCES privacy.notices,
  verification_id uuid,
  crm_confirmed_at timestamptz,
  lead_id        uuid REFERENCES crm.leads ON DELETE SET NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
-- Asking again about the same subject updates the open request instead of adding one.
CREATE UNIQUE INDEX call_requests_one_open ON crm.call_requests (phone_hash, email_hash, service) WHERE status = 'new';
CREATE INDEX call_requests_day ON crm.call_requests (preferred_date, preferred_slot) WHERE status IN ('new', 'confirmed');
COMMENT ON TABLE crm.call_requests IS 'Talk to an expert. A guest confirms the phone by code. Without agreement to be contacted nothing is saved';

CREATE TABLE crm.contact_messages (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id    uuid REFERENCES identity.users ON DELETE SET NULL,
  name       text NOT NULL,
  email_enc  bytea NOT NULL,
  email_hash bytea NOT NULL,
  subject    text NOT NULL,
  message    text NOT NULL CHECK (length(message) <= 4000),
  topic      text,
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'answered', 'spam')),
  handled_by uuid REFERENCES identity.staff,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE crm.contact_messages IS 'Messages from the contact form';

-- ===================================================================
-- MESSAGING
-- ===================================================================
CREATE TABLE messaging.templates (
  id              uuid PRIMARY KEY DEFAULT uuidv7(),
  code            text NOT NULL,
  channel         text NOT NULL CHECK (channel IN ('email', 'sms', 'whatsapp')),
  locale          text NOT NULL,
  version         integer NOT NULL,
  category        text NOT NULL CHECK (category IN ('security', 'service', 'promotional')),
  subject         text,
  body            text NOT NULL,
  variables       text[] NOT NULL DEFAULT '{}',
  dlt_template_id text,
  provider_name   text,
  is_active       boolean NOT NULL DEFAULT false,
  UNIQUE (code, channel, locale, version),
  CHECK (channel <> 'email' OR subject IS NOT NULL),
  CHECK (channel <> 'sms' OR NOT is_active OR dlt_template_id IS NOT NULL)
);
CREATE UNIQUE INDEX templates_one_active ON messaging.templates (code, channel, locale) WHERE is_active;
COMMENT ON TABLE messaging.templates IS 'Message texts. An SMS text cannot go live without its Indian DLT template id';

CREATE TABLE messaging.messages (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  dedupe_key   text NOT NULL UNIQUE,
  user_id      uuid REFERENCES identity.users ON DELETE CASCADE,
  contact_hash bytea NOT NULL,
  template_id  uuid NOT NULL REFERENCES messaging.templates,
  variables    jsonb NOT NULL DEFAULT '{}',
  status       text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'delivered', 'failed', 'suppressed')),
  provider     text,
  provider_id  text,
  error        text,
  send_after   timestamptz NOT NULL DEFAULT now(),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_queue ON messaging.messages (send_after) WHERE status = 'queued';
CREATE INDEX messages_by_provider ON messaging.messages (provider, provider_id);
CREATE INDEX messages_by_user ON messaging.messages (user_id, created_at DESC);
COMMENT ON TABLE messaging.messages IS 'Everything we send. dedupe_key stops a retry from sending twice. Codes are never stored in variables';

CREATE TABLE messaging.suppressions (
  contact_hash bytea NOT NULL,
  channel      text NOT NULL CHECK (channel IN ('email', 'sms', 'whatsapp')),
  reason       text NOT NULL CHECK (reason IN ('bounce', 'complaint', 'opt_out', 'invalid')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (contact_hash, channel)
);
COMMENT ON TABLE messaging.suppressions IS 'Addresses and numbers we must not write to';

-- ===================================================================
-- INTEGRATION
-- ===================================================================
CREATE TABLE integration.connectors (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  code       text NOT NULL UNIQUE,
  kind       text NOT NULL CHECK (kind IN ('email', 'sms', 'whatsapp', 'crm', 'lms', 'payment', 'calendar', 'sso', 'ai', 'analytics')),
  provider   text NOT NULL,
  is_enabled boolean NOT NULL DEFAULT false,
  settings   jsonb NOT NULL DEFAULT '{}',
  secret_ref text,
  health     text NOT NULL DEFAULT 'unknown' CHECK (health IN ('unknown', 'ok', 'degraded', 'down')),
  checked_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE integration.connectors IS 'Outside services. secret_ref names an entry in the secret store, never the secret itself';

CREATE TABLE integration.outbox (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  type         text NOT NULL,
  subject_type text NOT NULL,
  subject_id   uuid NOT NULL,
  payload      jsonb NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);
CREATE INDEX outbox_waiting ON integration.outbox (id) WHERE published_at IS NULL;
COMMENT ON TABLE integration.outbox IS 'Events written in the same transaction as the change itself, so none is lost or invented';

CREATE TABLE integration.deliveries (
  id              uuid PRIMARY KEY DEFAULT uuidv7(),
  event_id        uuid NOT NULL REFERENCES integration.outbox ON DELETE CASCADE,
  connector_id    uuid NOT NULL REFERENCES integration.connectors,
  status          text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'done', 'skipped', 'dead')),
  tries           smallint NOT NULL DEFAULT 0,
  next_try_at     timestamptz NOT NULL DEFAULT now(),
  last_error      text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, connector_id)
);
CREATE INDEX deliveries_due ON integration.deliveries (next_try_at) WHERE status = 'waiting';
COMMENT ON TABLE integration.deliveries IS 'One event to one connector, with its retries. dead means a person has to look';

CREATE TABLE integration.incoming (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  connector_id uuid NOT NULL REFERENCES integration.connectors,
  external_id  text NOT NULL,
  payload      jsonb NOT NULL,
  received_at  timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  error        text,
  UNIQUE (connector_id, external_id)
);
CREATE INDEX incoming_waiting ON integration.incoming (received_at) WHERE processed_at IS NULL;
COMMENT ON TABLE integration.incoming IS 'Webhooks from outside, stored once after their signature was checked';

CREATE TABLE integration.external_ids (
  connector_id uuid REFERENCES integration.connectors ON DELETE CASCADE,
  entity_type  text NOT NULL,
  entity_id    uuid NOT NULL,
  external_id  text NOT NULL,
  synced_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (connector_id, entity_type, entity_id),
  UNIQUE (connector_id, entity_type, external_id)
);
COMMENT ON TABLE integration.external_ids IS 'Our id beside theirs, for example a lead and its CRM record';

CREATE TABLE integration.idempotency_keys (
  key          text NOT NULL,
  actor        text NOT NULL,
  route        text NOT NULL,
  request_hash bytea NOT NULL,
  status_code  smallint,
  response     jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (actor, route, key)
);
CREATE INDEX idempotency_age ON integration.idempotency_keys (created_at);
COMMENT ON TABLE integration.idempotency_keys IS 'Answers to repeated requests, so a double tap or a retry has one effect. Kept for one day';

-- ===================================================================
-- AI
-- ===================================================================
CREATE TABLE ai.prompts (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  task          text NOT NULL CHECK (task IN ('tutor', 'explain_mistake', 'lead_brief', 'sort_message', 'draft_level')),
  version       integer NOT NULL,
  model         text NOT NULL,
  effort        text NOT NULL CHECK (effort IN ('low', 'medium', 'high', 'xhigh', 'max')),
  max_tokens    integer NOT NULL CHECK (max_tokens > 0),
  system_text   text NOT NULL,
  output_schema jsonb,
  is_active     boolean NOT NULL DEFAULT false,
  approved_by   uuid REFERENCES identity.staff,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (task, version),
  CHECK (NOT is_active OR approved_by IS NOT NULL)
);
CREATE UNIQUE INDEX prompts_one_active ON ai.prompts (task) WHERE is_active;
COMMENT ON TABLE ai.prompts IS 'Instructions, model and settings for each AI task. Changing a model is a new row, not a release';

CREATE TABLE ai.conversations (
  id              uuid PRIMARY KEY DEFAULT uuidv7(),
  learner_id      uuid NOT NULL REFERENCES learning.learners ON DELETE CASCADE,
  course_id       uuid REFERENCES catalog.courses,
  created_at      timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX conversations_by_learner ON ai.conversations (learner_id, last_message_at DESC);
COMMENT ON TABLE ai.conversations IS 'Chats with the falcon tutor';

CREATE TABLE ai.runs (
  id                 uuid PRIMARY KEY DEFAULT uuidv7(),
  prompt_id          uuid NOT NULL REFERENCES ai.prompts,
  learner_id         uuid REFERENCES learning.learners ON DELETE SET NULL,
  provider           text NOT NULL,
  model              text NOT NULL,
  input_tokens       integer NOT NULL DEFAULT 0,
  cache_read_tokens  integer NOT NULL DEFAULT 0,
  cache_write_tokens integer NOT NULL DEFAULT 0,
  output_tokens      integer NOT NULL DEFAULT 0,
  cost_usd           numeric(12,6) NOT NULL DEFAULT 0,
  took_ms            integer,
  stop_reason        text,
  error              text,
  created_at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX runs_by_day ON ai.runs (created_at, prompt_id);
CREATE INDEX runs_by_learner ON ai.runs (learner_id, created_at DESC);
COMMENT ON TABLE ai.runs IS 'One row per model call: tokens, cost, time, result. Holds no text';

CREATE TABLE ai.messages (
  id              uuid PRIMARY KEY DEFAULT uuidv7(),
  conversation_id uuid NOT NULL REFERENCES ai.conversations ON DELETE CASCADE,
  author          text NOT NULL CHECK (author IN ('learner', 'falcon')),
  content         jsonb NOT NULL,
  sources         uuid[] NOT NULL DEFAULT '{}',
  run_id          uuid REFERENCES ai.runs ON DELETE SET NULL,
  rating          smallint CHECK (rating IN (-1, 1)),
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_in_order ON ai.messages (conversation_id, id);
COMMENT ON TABLE ai.messages IS 'Chat turns, stored as the provider returned them so a conversation can continue unchanged';

CREATE TABLE ai.explanations (
  exercise_id  uuid REFERENCES catalog.exercises ON DELETE CASCADE,
  answer_hash  bytea NOT NULL,
  text         text NOT NULL,
  run_id       uuid REFERENCES ai.runs ON DELETE SET NULL,
  is_approved  boolean NOT NULL DEFAULT false,
  times_shown  integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (exercise_id, answer_hash)
);
COMMENT ON TABLE ai.explanations IS 'Why a certain wrong answer is wrong. Written once, reviewed, then reused for everyone';

CREATE TABLE ai.chunks (
  id              uuid PRIMARY KEY DEFAULT uuidv7(),
  version_id      uuid NOT NULL REFERENCES catalog.course_versions ON DELETE CASCADE,
  source_type     text NOT NULL CHECK (source_type IN ('course', 'level', 'exercise')),
  source_id       uuid NOT NULL,
  text            text NOT NULL,
  content_hash    bytea NOT NULL,
  embedding_model text NOT NULL,
  embedding       vector(1024) NOT NULL,
  UNIQUE (source_type, source_id, content_hash, embedding_model)
);
CREATE INDEX chunks_nearest ON ai.chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX chunks_by_version ON ai.chunks (version_id);
COMMENT ON TABLE ai.chunks IS 'Searchable pieces of published course text. No personal data goes in here';

CREATE TABLE ai.reviews (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  run_id      uuid REFERENCES ai.runs ON DELETE SET NULL,
  target_type text NOT NULL CHECK (target_type IN ('level', 'explanation', 'translation')),
  target_id   uuid,
  draft       jsonb NOT NULL,
  decision    text NOT NULL DEFAULT 'waiting' CHECK (decision IN ('waiting', 'accepted', 'edited', 'rejected')),
  reviewer_id uuid REFERENCES identity.staff,
  notes       text,
  decided_at  timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK ((decision = 'waiting') = (decided_at IS NULL)),
  CHECK (decision = 'waiting' OR reviewer_id IS NOT NULL)
);
CREATE INDEX reviews_waiting ON ai.reviews (created_at) WHERE decision = 'waiting';
COMMENT ON TABLE ai.reviews IS 'AI-written content waiting for a person. Nothing is published from here on its own';

CREATE TABLE ai.budgets (
  scope       text PRIMARY KEY CHECK (scope IN ('all', 'tutor', 'explain_mistake', 'lead_brief', 'sort_message', 'draft_level')),
  daily_usd   numeric(10,2) NOT NULL CHECK (daily_usd >= 0),
  per_learner_daily integer CHECK (per_learner_daily > 0),
  is_paused   boolean NOT NULL DEFAULT false,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE ai.budgets IS 'Daily limits and an off switch for each AI task';

CREATE TABLE ai.eval_cases (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  task        text NOT NULL,
  input       jsonb NOT NULL,
  expectation text NOT NULL,
  is_active   boolean NOT NULL DEFAULT true
);
CREATE TABLE ai.eval_results (
  prompt_id  uuid REFERENCES ai.prompts ON DELETE CASCADE,
  case_id    uuid REFERENCES ai.eval_cases ON DELETE CASCADE,
  passed     boolean NOT NULL,
  notes      text,
  run_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (prompt_id, case_id, run_at)
);
COMMENT ON TABLE ai.eval_cases IS 'Test questions every new prompt or model must pass';
COMMENT ON TABLE ai.eval_results IS 'How each prompt version did on those tests';

-- ===================================================================
-- OPS
-- ===================================================================
CREATE TABLE ops.audit_log (
  id         uuid NOT NULL DEFAULT uuidv7(),
  actor_id   uuid,
  actor_kind text NOT NULL CHECK (actor_kind IN ('staff', 'learner', 'system')),
  action     text NOT NULL,
  entity     text NOT NULL,
  entity_id  uuid,
  details    jsonb NOT NULL DEFAULT '{}',
  request_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (created_at, id)
) PARTITION BY RANGE (created_at);
CREATE TABLE ops.audit_log_default PARTITION OF ops.audit_log DEFAULT;
CREATE INDEX audit_by_entity ON ops.audit_log (entity, entity_id, created_at DESC);
CREATE TRIGGER audit_append_only BEFORE UPDATE OR DELETE ON ops.audit_log FOR EACH ROW EXECUTE FUNCTION ops.refuse_change();
COMMENT ON TABLE ops.audit_log IS 'Who saw or changed personal data, and when. Append-only. Old months are dropped as whole partitions';

CREATE TABLE ops.feature_flags (
  code       text PRIMARY KEY,
  is_on      boolean NOT NULL DEFAULT false,
  rollout    smallint NOT NULL DEFAULT 100 CHECK (rollout BETWEEN 0 AND 100),
  note       text NOT NULL,
  updated_by uuid REFERENCES identity.staff,
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE ops.feature_flags IS 'Switches for features, by share of learners';

CREATE TABLE ops.job_runs (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  job         text NOT NULL,
  run_for     date NOT NULL,
  status      text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'done', 'failed')),
  rows_done   integer NOT NULL DEFAULT 0,
  error       text,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  UNIQUE (job, run_for)
);
COMMENT ON TABLE ops.job_runs IS 'Scheduled jobs. The unique key stops one job running twice for the same day';

-- ===================================================================
-- FULL LESSONS: what an enrolled student works through
-- ===================================================================
CREATE TABLE catalog.lessons (
  id             uuid PRIMARY KEY DEFAULT uuidv7(),
  version_id     uuid NOT NULL REFERENCES catalog.course_versions ON DELETE CASCADE,
  number         smallint NOT NULL CHECK (number > 0),
  title          text NOT NULL,
  summary        text NOT NULL,
  recording_ref  text,
  recording_secs integer CHECK (recording_secs > 0),
  watch_percent  smallint NOT NULL DEFAULT 80 CHECK (watch_percent BETWEEN 0 AND 100),
  UNIQUE (version_id, number),
  CHECK ((recording_ref IS NULL) = (recording_secs IS NULL))
);
COMMENT ON TABLE catalog.lessons IS 'Lessons of the full course. recording_ref is the id of the recording in the LMS';

CREATE TABLE catalog.assessments (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  version_id   uuid NOT NULL UNIQUE REFERENCES catalog.course_versions ON DELETE CASCADE,
  pass_percent smallint NOT NULL DEFAULT 80 CHECK (pass_percent BETWEEN 1 AND 100)
);
COMMENT ON TABLE catalog.assessments IS 'The test at the end of a course and the score needed to pass';

CREATE TABLE catalog.projects (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  version_id  uuid NOT NULL UNIQUE REFERENCES catalog.course_versions ON DELETE CASCADE,
  brief       text NOT NULL,
  marking     jsonb NOT NULL DEFAULT '[]',
  is_required boolean NOT NULL DEFAULT true
);
COMMENT ON TABLE catalog.projects IS 'The practical task, if a course has one, and how it is marked';

ALTER TABLE catalog.exercises
  ALTER COLUMN level_id DROP NOT NULL,
  ADD COLUMN lesson_id uuid REFERENCES catalog.lessons ON DELETE CASCADE,
  ADD COLUMN assessment_id uuid REFERENCES catalog.assessments ON DELETE CASCADE,
  ADD COLUMN about_lesson_id uuid REFERENCES catalog.lessons ON DELETE CASCADE,
  ADD CONSTRAINT exercises_one_home CHECK (num_nonnulls(level_id, lesson_id, assessment_id) = 1),
  ADD CONSTRAINT exercises_topic CHECK ((assessment_id IS NULL) = (about_lesson_id IS NULL)),
  ADD CONSTRAINT exercises_in_lesson UNIQUE (lesson_id, position),
  ADD CONSTRAINT exercises_in_assessment UNIQUE (assessment_id, position);
COMMENT ON COLUMN catalog.exercises.about_lesson_id IS 'The topic of an assessment question, so a student knows what to revise';

CREATE TABLE catalog.version_reviews (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  version_id  uuid NOT NULL REFERENCES catalog.course_versions ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES identity.staff,
  decision    text NOT NULL CHECK (decision IN ('approved', 'returned')),
  comments    text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (decision = 'approved' OR length(trim(coalesce(comments, ''))) > 0)
);
CREATE INDEX version_reviews_history ON catalog.version_reviews (version_id, created_at DESC);
COMMENT ON TABLE catalog.version_reviews IS 'Each decision of the Academy Head. Returning a draft needs comments';

-- ===================================================================
-- COMMERCE: prices, orders, payments, receipts, refunds. Amounts are in paise.
-- ===================================================================
CREATE TABLE commerce.products (
  id        uuid PRIMARY KEY DEFAULT uuidv7(),
  kind      text NOT NULL CHECK (kind IN ('course', 'bundle', 'certificate')),
  name      text NOT NULL,
  is_active boolean NOT NULL DEFAULT true
);
COMMENT ON TABLE commerce.products IS 'What can be paid for: a course, a bundle, or a certificate fee. A course without one is free';

CREATE TABLE commerce.product_courses (
  product_id uuid REFERENCES commerce.products ON DELETE CASCADE,
  course_id  uuid REFERENCES catalog.courses,
  PRIMARY KEY (product_id, course_id)
);
CREATE INDEX product_courses_course ON commerce.product_courses (course_id);
COMMENT ON TABLE commerce.product_courses IS 'Courses a product opens. A bundle has several';

CREATE TABLE commerce.prices (
  id          uuid PRIMARY KEY DEFAULT uuidv7(),
  product_id  uuid NOT NULL REFERENCES commerce.products,
  amount      bigint NOT NULL CHECK (amount > 0),
  tax_percent numeric(5,2) NOT NULL DEFAULT 0 CHECK (tax_percent >= 0),
  currency    text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  valid_from  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES identity.staff
);
CREATE INDEX prices_current ON commerce.prices (product_id, valid_from DESC);
COMMENT ON TABLE commerce.prices IS 'Prices before tax. A new price is a new row, so old orders stay explainable';

CREATE TABLE commerce.refund_policies (
  id                 uuid PRIMARY KEY DEFAULT uuidv7(),
  version            integer NOT NULL UNIQUE,
  window_days        smallint CHECK (window_days >= 0),
  max_progress       smallint CHECK (max_progress BETWEEN 0 AND 100),
  partial_allowed    boolean,
  certificate_effect text,
  bundle_effect      text,
  text               text NOT NULL,
  is_active          boolean NOT NULL DEFAULT false,
  CHECK (NOT is_active OR num_nulls(window_days, max_progress, partial_allowed, certificate_effect, bundle_effect) = 0)
);
CREATE UNIQUE INDEX refund_policies_one_active ON commerce.refund_policies (is_active) WHERE is_active;
COMMENT ON TABLE commerce.refund_policies IS 'Refund rules by version. A policy cannot be switched on while a point is undecided';

CREATE TABLE commerce.quotes (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id    uuid NOT NULL REFERENCES identity.users,
  product_id uuid NOT NULL REFERENCES commerce.products,
  price_id   uuid NOT NULL REFERENCES commerce.prices,
  net        bigint NOT NULL,
  tax        bigint NOT NULL,
  total      bigint NOT NULL CHECK (total = net + tax),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '30 minutes',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX quotes_by_user ON commerce.quotes (user_id);
COMMENT ON TABLE commerce.quotes IS 'The price a student sees and confirms, valid for 30 minutes';

CREATE TABLE commerce.orders (
  id                uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id           uuid NOT NULL REFERENCES identity.users,
  product_id        uuid NOT NULL REFERENCES commerce.products,
  quote_id          uuid NOT NULL UNIQUE REFERENCES commerce.quotes,
  refund_policy_id  uuid REFERENCES commerce.refund_policies,
  total             bigint NOT NULL CHECK (total > 0),
  status            text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'expired', 'partly_refunded', 'refunded')),
  provider_order_id text UNIQUE,
  next_check_at     timestamptz DEFAULT now() + interval '1 minute',
  paid_at           timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX orders_one_pending ON commerce.orders (user_id, product_id) WHERE status = 'pending';
CREATE INDEX orders_by_user ON commerce.orders (user_id, created_at DESC);
CREATE INDEX orders_to_check ON commerce.orders (next_check_at) WHERE status = 'pending';
COMMENT ON TABLE commerce.orders IS 'One open order for each student and product, so nobody pays twice';

CREATE TABLE commerce.payments (
  id                  uuid PRIMARY KEY DEFAULT uuidv7(),
  order_id            uuid NOT NULL REFERENCES commerce.orders,
  provider            text NOT NULL DEFAULT 'razorpay',
  provider_payment_id text NOT NULL,
  amount              bigint NOT NULL,
  status              text NOT NULL CHECK (status IN ('verified', 'extra', 'wrong_amount')),
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_payment_id)
);
CREATE UNIQUE INDEX payments_one_verified ON commerce.payments (order_id) WHERE status = 'verified';
COMMENT ON TABLE commerce.payments IS 'Payments confirmed by Razorpay. extra and wrong_amount go back to the payer. Card details never reach us';

CREATE TABLE commerce.receipt_series (
  year        text PRIMARY KEY,
  last_number integer NOT NULL DEFAULT 0
);
COMMENT ON TABLE commerce.receipt_series IS 'Counter for receipt numbers without gaps, by Indian financial year';

CREATE TABLE commerce.receipts (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  order_id     uuid NOT NULL UNIQUE REFERENCES commerce.orders,
  number       text NOT NULL UNIQUE,
  billing_name text NOT NULL,
  net          bigint NOT NULL,
  tax          bigint NOT NULL,
  total        bigint NOT NULL,
  storage_key  text,
  issued_at    timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE commerce.receipts IS 'Exactly one for each paid order';

CREATE TABLE commerce.refund_requests (
  id                 uuid PRIMARY KEY DEFAULT uuidv7(),
  order_id           uuid NOT NULL REFERENCES commerce.orders,
  user_id            uuid NOT NULL REFERENCES identity.users,
  reason             text NOT NULL CHECK (length(trim(reason)) > 0),
  facts              jsonb NOT NULL DEFAULT '{}',
  status             text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'approved', 'declined', 'processed')),
  amount             bigint CHECK (amount > 0),
  decided_by         uuid REFERENCES identity.staff,
  decision_reason    text,
  decided_at         timestamptz,
  provider_refund_id text UNIQUE,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'open' OR (decided_by IS NOT NULL AND length(trim(coalesce(decision_reason, ''))) > 0)),
  CHECK (status NOT IN ('approved', 'processed') OR amount IS NOT NULL)
);
CREATE UNIQUE INDEX refund_requests_one_open ON commerce.refund_requests (order_id) WHERE status IN ('open', 'approved');
CREATE INDEX refund_requests_user ON commerce.refund_requests (user_id);
COMMENT ON TABLE commerce.refund_requests IS 'Refund requests with purchase date and progress at that moment, and a reason for each decision';

-- ===================================================================
-- ENROLMENT AND FULL COURSE PROGRESS
-- ===================================================================
CREATE TABLE learning.enrolments (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  user_id      uuid NOT NULL REFERENCES identity.users,
  course_id    uuid NOT NULL REFERENCES catalog.courses,
  version_id   uuid NOT NULL REFERENCES catalog.course_versions,
  order_id     uuid REFERENCES commerce.orders,
  status       text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  lms_ready_at timestamptz,
  completed_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX enrolments_one_active ON learning.enrolments (user_id, course_id) WHERE status = 'active';
CREATE INDEX enrolments_by_order ON learning.enrolments (order_id);
CREATE INDEX enrolments_done ON learning.enrolments (completed_at) WHERE completed_at IS NOT NULL;
COMMENT ON TABLE learning.enrolments IS 'The right to a full course. A student keeps the version they started with';

CREATE TABLE learning.lesson_progress (
  enrolment_id    uuid REFERENCES learning.enrolments ON DELETE CASCADE,
  lesson_id       uuid REFERENCES catalog.lessons,
  watched_percent smallint NOT NULL DEFAULT 0 CHECK (watched_percent BETWEEN 0 AND 100),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (enrolment_id, lesson_id)
);
COMMENT ON TABLE learning.lesson_progress IS 'Share of each recording really watched, as reported by the LMS';

CREATE TABLE learning.lesson_answers (
  enrolment_id uuid REFERENCES learning.enrolments ON DELETE CASCADE,
  exercise_id  uuid REFERENCES catalog.exercises,
  answer       jsonb NOT NULL,
  is_correct   boolean NOT NULL,
  answered_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (enrolment_id, exercise_id)
);
COMMENT ON TABLE learning.lesson_answers IS 'Latest answer to each lesson exercise';

CREATE TABLE learning.assessment_tries (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  enrolment_id  uuid NOT NULL REFERENCES learning.enrolments ON DELETE CASCADE,
  assessment_id uuid NOT NULL REFERENCES catalog.assessments,
  number        smallint NOT NULL,
  score         numeric(5,2),
  passed        boolean,
  started_at    timestamptz NOT NULL DEFAULT now(),
  finished_at   timestamptz,
  UNIQUE (enrolment_id, number),
  CHECK (num_nulls(score, passed, finished_at) IN (0, 3))
);
COMMENT ON TABLE learning.assessment_tries IS 'Every try at the assessment. The number of tries is not limited';

CREATE TABLE learning.assessment_answers (
  try_id      uuid REFERENCES learning.assessment_tries ON DELETE CASCADE,
  exercise_id uuid REFERENCES catalog.exercises,
  answer      jsonb NOT NULL,
  is_correct  boolean NOT NULL,
  PRIMARY KEY (try_id, exercise_id)
);
COMMENT ON TABLE learning.assessment_answers IS 'Answers of one try';

CREATE TABLE learning.revisions (
  try_id    uuid REFERENCES learning.assessment_tries ON DELETE CASCADE,
  lesson_id uuid REFERENCES catalog.lessons,
  done_at   timestamptz,
  PRIMARY KEY (try_id, lesson_id)
);
COMMENT ON TABLE learning.revisions IS 'Topics missed in a failed try. All must be revised before the next one';

CREATE TABLE learning.project_submissions (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  enrolment_id uuid NOT NULL REFERENCES learning.enrolments ON DELETE CASCADE,
  project_id   uuid NOT NULL REFERENCES catalog.projects,
  number       smallint NOT NULL,
  note         text,
  storage_keys text[] NOT NULL DEFAULT '{}',
  status       text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'accepted', 'returned')),
  marked_by    uuid REFERENCES identity.staff,
  marks        jsonb,
  comments     text,
  marked_at    timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (enrolment_id, number),
  CHECK (status = 'waiting' OR (marked_by IS NOT NULL AND marked_at IS NOT NULL)),
  CHECK (status <> 'returned' OR length(trim(coalesce(comments, ''))) > 0)
);
CREATE INDEX project_submissions_waiting ON learning.project_submissions (created_at) WHERE status = 'waiting';
COMMENT ON TABLE learning.project_submissions IS 'Projects handed in, with the trainer''s marks and comments';

CREATE TABLE learning.recommendations (
  enrolment_id uuid PRIMARY KEY REFERENCES learning.enrolments ON DELETE CASCADE,
  trainer_id   uuid NOT NULL REFERENCES identity.staff,
  note         text,
  created_at   timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE learning.recommendations IS 'The trainer''s recommendation, needed for every completion';

-- ===================================================================
-- CERTIFICATION
-- ===================================================================
CREATE TABLE certification.certificates (
  id             uuid PRIMARY KEY DEFAULT uuidv7(),
  public_id      text NOT NULL UNIQUE DEFAULT 'KAC-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  enrolment_id   uuid NOT NULL REFERENCES learning.enrolments,
  status         text NOT NULL DEFAULT 'selected' CHECK (status IN ('selected', 'awaiting_fee', 'ready', 'issued', 'revoked', 'withdrawn')),
  holder_name    text,
  fee_order_id   uuid REFERENCES commerce.orders,
  selected_by    uuid NOT NULL REFERENCES identity.staff,
  issued_by      uuid REFERENCES identity.staff,
  issued_at      timestamptz,
  storage_key    text,
  sha256         bytea,
  revoked_reason text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'issued' OR num_nulls(holder_name, issued_by, issued_at, storage_key, sha256) = 0),
  CHECK (status <> 'revoked' OR revoked_reason IS NOT NULL)
);
CREATE UNIQUE INDEX certificates_one ON certification.certificates (enrolment_id) WHERE status NOT IN ('revoked', 'withdrawn');
COMMENT ON TABLE certification.certificates IS 'One certificate for each enrolment, from selection to the issued PDF. public_id is behind the QR code';

CREATE TABLE certification.exceptions (
  certificate_id uuid REFERENCES certification.certificates ON DELETE CASCADE,
  requirement    text NOT NULL CHECK (requirement IN ('recordings', 'exercises', 'assessment', 'project', 'recommendation')),
  reason         text NOT NULL CHECK (length(trim(reason)) >= 10),
  allowed_by     uuid NOT NULL REFERENCES identity.staff,
  created_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (certificate_id, requirement)
);
CREATE TRIGGER exceptions_append_only BEFORE UPDATE OR DELETE ON certification.exceptions FOR EACH ROW EXECUTE FUNCTION ops.refuse_change();
COMMENT ON TABLE certification.exceptions IS 'Requirements waived by the Operations Head or Super Admin, with the reason. Append-only';

CREATE TABLE crm.course_interest (
  id              uuid PRIMARY KEY DEFAULT uuidv7(),
  course_id       uuid NOT NULL REFERENCES catalog.courses,
  email_enc       bytea NOT NULL,
  email_hash      bytea NOT NULL,
  notice_id       uuid NOT NULL REFERENCES privacy.notices,
  notified_at     timestamptz,
  unsubscribed_at timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, email_hash)
);
CREATE INDEX course_interest_email ON crm.course_interest (email_hash);
COMMENT ON TABLE crm.course_interest IS 'Tell me when it opens. Only an email, one launch message, never a lead';

CREATE TABLE ops.policies (
  code       text PRIMARY KEY,
  value      jsonb NOT NULL,
  is_decided boolean NOT NULL,
  note       text NOT NULL,
  updated_by uuid REFERENCES identity.staff,
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE ops.policies IS 'Business settings, marked as decided or still open';

-- ---------- links that clean-up and erasing follow ----------
CREATE INDEX learners_merged     ON learning.learners (merged_into) WHERE merged_into IS NOT NULL;
CREATE INDEX level_runs_by_level ON learning.level_runs (level_id);
CREATE INDEX call_requests_user  ON crm.call_requests (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX call_requests_email ON crm.call_requests (email_hash);
CREATE INDEX contact_msgs_email  ON crm.contact_messages (email_hash);
CREATE INDEX contact_msgs_user   ON crm.contact_messages (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX requests_by_user    ON privacy.requests (user_id);
CREATE INDEX ai_messages_run     ON ai.messages (run_id) WHERE run_id IS NOT NULL;
CREATE INDEX explanations_run    ON ai.explanations (run_id) WHERE run_id IS NOT NULL;
CREATE INDEX reviews_run         ON ai.reviews (run_id) WHERE run_id IS NOT NULL;

-- ---------- updated_at everywhere it exists ----------
DO $$ DECLARE t record; BEGIN
  FOR t IN SELECT table_schema s, table_name n FROM information_schema.columns
           WHERE column_name = 'updated_at' AND table_schema IN ('identity','privacy','catalog','learning','commerce','certification','crm','messaging','integration','ai','ops')
  LOOP EXECUTE format('CREATE TRIGGER touch BEFORE UPDATE ON %I.%I FOR EACH ROW EXECUTE FUNCTION ops.touch()', t.s, t.n); END LOOP;
END $$;

-- ===================================================================
-- RULES THAT MUST NEVER BE SKIPPED
-- ===================================================================

-- Who is asking. The application sets both values at the start of each transaction.
CREATE FUNCTION api.me_learner() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('app.learner_id', true), '')::uuid $$;
CREATE FUNCTION api.me_user() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('app.user_id', true), '')::uuid $$;

-- What is still missing before an account is active?
CREATE FUNCTION api.account_state(p_user uuid) RETURNS text LANGUAGE sql STABLE AS $$
  SELECT CASE
    WHEN u.status IN ('locked', 'erased') THEN u.status
    WHEN EXISTS (SELECT 1 FROM ops.policies p, jsonb_array_elements_text(p.value) need WHERE p.code = 'signup.contacts'
      AND NOT EXISTS (SELECT 1 FROM identity.user_contacts c WHERE c.user_id = u.id AND c.channel = need)) THEN 'needs_contacts'
    WHEN u.profile_done_at IS NULL OR l.age_band IS NULL THEN 'needs_profile'
    WHEN NOT coalesce((SELECT c.granted FROM privacy.current_consents c WHERE c.learner_id = l.id AND c.purpose = 'terms'), false) THEN 'needs_terms'
    WHEN l.age_band = 'under_18' AND NOT EXISTS (SELECT 1 FROM privacy.guardian_consents g WHERE g.user_id = u.id AND g.status = 'given') THEN 'needs_guardian'
    ELSE 'active' END
  FROM identity.users u LEFT JOIN learning.learners l ON l.user_id = u.id WHERE u.id = p_user
$$;
COMMENT ON FUNCTION api.account_state IS 'active, or the next thing that is missing';

-- May this learner open this level? Used before a run starts and again before it is counted.
CREATE FUNCTION api.level_state(p_learner uuid, p_level uuid) RETURNS text
LANGUAGE sql STABLE AS $$
  SELECT CASE
    WHEN v.state <> 'published' THEN 'unavailable'
    WHEN l.number > coalesce(p.highest_level, 0) + 1 THEN 'finish_previous'
    WHEN l.access = 'profile' AND NOT EXISTS (
      SELECT 1 FROM learning.learners x WHERE x.id = p_learner AND api.account_state(x.user_id) = 'active') THEN 'needs_profile'
    ELSE 'open' END
  FROM catalog.levels l
  JOIN catalog.course_versions v ON v.id = l.version_id
  LEFT JOIN learning.course_progress p ON p.course_id = l.course_id AND p.learner_id = p_learner
  WHERE l.id = p_level
$$;
COMMENT ON FUNCTION api.level_state IS 'open, finish_previous, needs_profile or unavailable';

-- Opens a level and deals its exercises. The gate is checked here, so no screen can forget it.
CREATE FUNCTION api.start_level(p_learner uuid, p_level uuid) RETURNS uuid
LANGUAGE plpgsql AS $$
DECLARE lv catalog.levels; state text := api.level_state(p_learner, p_level); dealt uuid[]; run uuid;
BEGIN
  IF state IS DISTINCT FROM 'open' THEN RAISE EXCEPTION 'level is closed: %', coalesce(state, 'unavailable') USING ERRCODE = 'check_violation'; END IF;
  SELECT * INTO lv FROM catalog.levels WHERE id = p_level;
  IF lv.kind = 'teach' THEN
    SELECT array_agg(id ORDER BY position) INTO dealt FROM catalog.exercises WHERE level_id = lv.id;
  ELSE
    SELECT array_agg(id) INTO dealt FROM (SELECT e.id FROM catalog.exercises e JOIN catalog.levels l ON l.id = e.level_id
      WHERE l.version_id = lv.version_id AND l.number = ANY (lv.draw_from) ORDER BY random() LIMIT lv.draw_count) x;
  END IF;
  IF dealt IS NULL THEN RAISE EXCEPTION 'level has no exercises' USING ERRCODE = 'no_data_found'; END IF;
  INSERT INTO learning.level_runs (learner_id, course_id, level_id, level_number, exercise_ids) VALUES (p_learner, lv.course_id, lv.id, lv.number, dealt) RETURNING id INTO run;
  RETURN run;
END $$;

-- Counts a finished level exactly once, however often it is called.
CREATE FUNCTION api.finish_level(p_run uuid) RETURNS TABLE (points_earned integer, highest_level smallint, already_counted boolean)
LANGUAGE plpgsql AS $$
DECLARE r learning.level_runs; lv catalog.levels; tz text; today date; is_first boolean; right_answers integer; first_right integer; earned integer := 0; state text;
BEGIN
  SELECT * INTO r FROM learning.level_runs WHERE id = p_run FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknown run' USING ERRCODE = 'no_data_found'; END IF;
  IF r.finished_at IS NOT NULL THEN
    RETURN QUERY SELECT coalesce((SELECT sum(x.points)::int FROM learning.points x WHERE x.run_id = r.id), 0), p.highest_level, true
      FROM learning.course_progress p WHERE p.learner_id = r.learner_id AND p.course_id = r.course_id;
    RETURN;
  END IF;

  PERFORM 1 FROM learning.learners WHERE id = r.learner_id FOR UPDATE;          -- two devices, one at a time
  SELECT * INTO lv FROM catalog.levels WHERE id = r.level_id;
  state := api.level_state(r.learner_id, r.level_id);
  IF state NOT IN ('open', 'unavailable') THEN RAISE EXCEPTION 'level is closed: %', state USING ERRCODE = 'check_violation'; END IF;

  SELECT count(DISTINCT a.exercise_id) FILTER (WHERE a.is_correct),
         count(DISTINCT a.exercise_id) FILTER (WHERE a.is_correct AND a.try_number = 1)
    INTO right_answers, first_right
    FROM learning.attempts a WHERE a.run_id = r.id AND a.exercise_id = ANY (r.exercise_ids);
  IF right_answers < cardinality(r.exercise_ids) THEN RAISE EXCEPTION 'level is not finished' USING ERRCODE = 'check_violation'; END IF;

  SELECT coalesce(u.time_zone, 'Asia/Kolkata') INTO tz FROM learning.learners x LEFT JOIN identity.users u ON u.id = x.user_id WHERE x.id = r.learner_id;
  today := (now() AT TIME ZONE tz)::date;
  is_first := NOT EXISTS (SELECT 1 FROM learning.course_progress p WHERE p.learner_id = r.learner_id AND p.course_id = r.course_id AND p.highest_level >= r.level_number);

  UPDATE learning.level_runs SET finished_at = now(), first_try = first_right WHERE id = r.id;
  INSERT INTO learning.points (learner_id, run_id, reason, points) VALUES (r.learner_id, r.id, CASE WHEN is_first THEN 'level' ELSE 'repeat' END, CASE WHEN is_first THEN lv.points ELSE 5 END);
  IF first_right = cardinality(r.exercise_ids) THEN INSERT INTO learning.points (learner_id, run_id, reason, points) VALUES (r.learner_id, r.id, 'perfect', 5); END IF;
  SELECT sum(x.points)::int INTO earned FROM learning.points x WHERE x.run_id = r.id;

  INSERT INTO learning.course_progress AS p (learner_id, course_id, highest_level) VALUES (r.learner_id, r.course_id, r.level_number)
    ON CONFLICT (learner_id, course_id) DO UPDATE SET highest_level = greatest(p.highest_level, excluded.highest_level), last_at = now();
  INSERT INTO learning.daily_activity AS d (learner_id, day, levels, points) VALUES (r.learner_id, today, 1, earned)
    ON CONFLICT (learner_id, day) DO UPDATE SET levels = d.levels + 1, points = d.points + excluded.points;
  INSERT INTO integration.outbox (type, subject_type, subject_id, payload)
    VALUES ('level.finished', 'learner', r.learner_id, jsonb_build_object('course_id', r.course_id, 'level', r.level_number, 'first_time', is_first, 'points', earned));

  RETURN QUERY SELECT earned, p.highest_level, false FROM learning.course_progress p WHERE p.learner_id = r.learner_id AND p.course_id = r.course_id;
END $$;
COMMENT ON FUNCTION api.finish_level IS 'Checks every answer and the gate, then writes progress, points, the day and the event together';

-- Gives a visitor's progress to a profile. If the profile already has progress, the best of both is kept.
CREATE FUNCTION api.claim_learner(p_visitor_learner uuid, p_user uuid) RETURNS uuid
LANGUAGE plpgsql AS $$
DECLARE target uuid;
BEGIN
  IF p_visitor_learner IS DISTINCT FROM api.me_learner() THEN RAISE EXCEPTION 'not your progress' USING ERRCODE = 'insufficient_privilege'; END IF;
  PERFORM 1 FROM learning.learners WHERE id = p_visitor_learner AND user_id IS NULL AND merged_into IS NULL FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'this progress already belongs to a profile' USING ERRCODE = 'check_violation'; END IF;
  SELECT id INTO target FROM learning.learners WHERE user_id = p_user FOR UPDATE;
  IF target IS NULL THEN
    UPDATE learning.learners SET user_id = p_user WHERE id = p_visitor_learner;
    RETURN p_visitor_learner;
  END IF;

  INSERT INTO learning.course_progress AS p (learner_id, course_id, highest_level, start_answer, started_at, last_at)
    SELECT target, course_id, highest_level, start_answer, started_at, last_at FROM learning.course_progress WHERE learner_id = p_visitor_learner
    ON CONFLICT (learner_id, course_id) DO UPDATE SET highest_level = greatest(p.highest_level, excluded.highest_level), started_at = least(p.started_at, excluded.started_at), last_at = greatest(p.last_at, excluded.last_at);
  INSERT INTO learning.daily_activity AS d (learner_id, day, levels, points)
    SELECT target, day, levels, points FROM learning.daily_activity WHERE learner_id = p_visitor_learner
    ON CONFLICT (learner_id, day) DO UPDATE SET levels = d.levels + excluded.levels, points = d.points + excluded.points;
  INSERT INTO profiling.answers SELECT target, question_id, option_id, answered_at FROM profiling.answers WHERE learner_id = p_visitor_learner ON CONFLICT DO NOTHING;
  INSERT INTO privacy.consents (learner_id, notice_id, purpose, granted, source, given_at)
    SELECT target, notice_id, purpose, granted, source, given_at FROM privacy.consents WHERE learner_id = p_visitor_learner;
  UPDATE learning.level_runs SET learner_id = target WHERE learner_id = p_visitor_learner;
  UPDATE learning.attempts   SET learner_id = target WHERE learner_id = p_visitor_learner;
  UPDATE learning.points     SET learner_id = target WHERE learner_id = p_visitor_learner;
  UPDATE ai.conversations    SET learner_id = target WHERE learner_id = p_visitor_learner;
  UPDATE identity.visitors   SET learner_id = target WHERE learner_id = p_visitor_learner;
  DELETE FROM learning.course_progress WHERE learner_id = p_visitor_learner;
  DELETE FROM learning.daily_activity  WHERE learner_id = p_visitor_learner;
  DELETE FROM profiling.answers        WHERE learner_id = p_visitor_learner;
  UPDATE learning.learners SET merged_into = target WHERE id = p_visitor_learner;
  RETURN target;
END $$;
COMMENT ON FUNCTION api.claim_learner IS 'Joins visitor progress to a profile without losing or doubling anything';

-- Books a call. Asking again about the same subject updates the open request and keeps its reference.
CREATE FUNCTION api.request_call(p_reference text, p_user uuid, p_name text, p_phone_enc bytea, p_phone_hash bytea, p_email_enc bytea, p_email_hash bytea,
  p_city text, p_service text, p_course uuid, p_date date, p_slot text, p_notice uuid, p_verification uuid DEFAULT NULL) RETURNS TABLE (reference text, created boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE q record;
BEGIN
  IF p_user IS NOT NULL THEN PERFORM api.must_be(p_user);
  ELSIF NOT EXISTS (SELECT 1 FROM identity.verifications v WHERE v.id = p_verification AND v.purpose = 'call' AND v.contact_hash = p_phone_hash AND v.completed_at > now() - interval '1 hour')
  THEN RAISE EXCEPTION 'confirm your phone first' USING ERRCODE = 'check_violation'; END IF;
  IF NOT EXISTS (SELECT 1 FROM privacy.notices n WHERE n.id = p_notice AND n.purpose = 'call_back') THEN RAISE EXCEPTION 'agreement to be contacted is needed' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO crm.call_requests AS c (reference, user_id, name, phone_enc, phone_hash, email_enc, email_hash, city, service, course_id, preferred_date, preferred_slot, notice_id, verification_id)
    VALUES (p_reference, p_user, p_name, p_phone_enc, p_phone_hash, p_email_enc, p_email_hash, p_city, p_service, p_course, p_date, p_slot, p_notice, p_verification)
    ON CONFLICT (phone_hash, email_hash, service) WHERE status = 'new'
    DO UPDATE SET name = excluded.name, city = excluded.city, course_id = excluded.course_id, preferred_date = excluded.preferred_date, preferred_slot = excluded.preferred_slot,
      notice_id = excluded.notice_id, user_id = coalesce(excluded.user_id, c.user_id)
    RETURNING c.id, c.reference, c.reference = p_reference AS is_new INTO q;
  INSERT INTO integration.outbox (type, subject_type, subject_id) VALUES (CASE WHEN q.is_new THEN 'call.requested' ELSE 'call.changed' END, 'call_request', q.id);
  RETURN QUERY SELECT q.reference, q.is_new;
END $$;

-- Days in a row, counted back from today, or from yesterday if today is still empty.
CREATE FUNCTION api.streak(p_learner uuid, p_today date) RETURNS integer
LANGUAGE sql STABLE AS $$
  WITH days AS (SELECT day, p_today - day AS back, row_number() OVER (ORDER BY day DESC) AS n FROM learning.daily_activity WHERE learner_id = p_learner AND day <= p_today),
       start AS (SELECT min(back) AS b FROM days)
  SELECT count(*)::int FROM days, start WHERE start.b <= 1 AND back = start.b + n - 1
$$;

-- May we write to this person for this kind of message?
CREATE FUNCTION api.may_message(p_user uuid, p_contact_hash bytea, p_channel text, p_category text) RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM messaging.suppressions s WHERE s.contact_hash = p_contact_hash AND s.channel = p_channel AND (p_category = 'promotional' OR s.reason <> 'opt_out')) THEN false
    WHEN p_category IN ('security', 'service') THEN true
    ELSE coalesce((SELECT c.granted FROM privacy.current_consents c JOIN learning.learners l ON l.id = c.learner_id WHERE l.user_id = p_user AND c.purpose = 'contact_me'), false)
  END
$$;
COMMENT ON FUNCTION api.may_message IS 'Asked before every message. Promotional messages need consent, security codes do not';

-- Erases a person but keeps course statistics that no longer point to anyone.
CREATE FUNCTION api.erase_user(p_user uuid) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE identity.users SET display_name = 'Erased', status = 'erased', erased_at = now() WHERE id = p_user AND status <> 'erased';
  IF NOT FOUND THEN RETURN; END IF;
  DELETE FROM crm.leads l            WHERE l.user_id = p_user OR EXISTS (SELECT 1 FROM identity.user_contacts c WHERE c.user_id = p_user AND c.value_hash = l.guest_phone_hash);
  DELETE FROM crm.course_interest i  WHERE EXISTS (SELECT 1 FROM identity.user_contacts c WHERE c.user_id = p_user AND c.value_hash = i.email_hash);
  DELETE FROM identity.logins        WHERE user_id = p_user;
  DELETE FROM commerce.quotes q      WHERE q.user_id = p_user AND NOT EXISTS (SELECT 1 FROM commerce.orders o WHERE o.quote_id = q.id);
  UPDATE certification.certificates  SET status = 'withdrawn', holder_name = NULL, storage_key = NULL WHERE enrolment_id IN (SELECT id FROM learning.enrolments WHERE user_id = p_user);
  DELETE FROM learning.project_submissions WHERE enrolment_id IN (SELECT id FROM learning.enrolments WHERE user_id = p_user);
  UPDATE learning.enrolments         SET status = 'ended' WHERE user_id = p_user;
  DELETE FROM crm.call_requests q    WHERE q.user_id = p_user OR EXISTS (SELECT 1 FROM identity.user_contacts c WHERE c.user_id = p_user AND c.value_hash IN (q.email_hash, q.phone_hash));
  DELETE FROM crm.contact_messages m WHERE m.user_id = p_user OR EXISTS (SELECT 1 FROM identity.user_contacts c WHERE c.user_id = p_user AND c.value_hash = m.email_hash);
  DELETE FROM identity.sessions      WHERE user_id = p_user;
  DELETE FROM identity.user_contacts WHERE user_id = p_user;
  DELETE FROM privacy.guardian_consents WHERE user_id = p_user;
  DELETE FROM messaging.messages     WHERE user_id = p_user;
  DELETE FROM ai.conversations       WHERE learner_id IN (SELECT id FROM learning.learners WHERE user_id = p_user);
  DELETE FROM identity.visitors      WHERE learner_id IN (SELECT id FROM learning.learners WHERE user_id = p_user);
  DELETE FROM profiling.answers      WHERE learner_id IN (SELECT id FROM learning.learners WHERE user_id = p_user);
  UPDATE learning.learners SET goal = NULL, role = NULL, areas = '{}', quiet_moment = NULL, age_band = NULL, user_id = NULL WHERE user_id = p_user;
  INSERT INTO integration.outbox (type, subject_type, subject_id) VALUES ('user.erased', 'user', p_user);
  INSERT INTO ops.audit_log (actor_kind, action, entity, entity_id) VALUES ('system', 'erase', 'identity.users', p_user);
END $$;
COMMENT ON FUNCTION api.erase_user IS 'Removes what identifies the person and tells the connectors to do the same. Receipts stay, because tax law requires them';

-- ===================================================================
-- RULES OF THE STUDENT JOURNEY
-- These functions run with the owner's rights. Each one checks who is asking.
-- ===================================================================
CREATE FUNCTION api.must_be(p_user uuid) RETURNS void LANGUAGE plpgsql STABLE AS $$
BEGIN IF p_user IS NULL OR p_user IS DISTINCT FROM api.me_user() THEN RAISE EXCEPTION 'not your account' USING ERRCODE = 'insufficient_privilege'; END IF; END $$;

CREATE FUNCTION api.staff_must(p_staff uuid, p_permission text) RETURNS void LANGUAGE plpgsql STABLE AS $$
BEGIN
  IF p_staff IS DISTINCT FROM api.me_user() OR NOT EXISTS (SELECT 1 FROM identity.staff s JOIN identity.staff_roles r ON r.staff_id = s.user_id
    JOIN identity.role_permissions p ON p.role_code = r.role_code WHERE s.user_id = p_staff AND s.is_active AND p.permission_code = p_permission)
  THEN RAISE EXCEPTION 'permission needed: %', p_permission USING ERRCODE = 'insufficient_privilege'; END IF;
END $$;

CREATE FUNCTION api.emit(p_type text, p_subject text, p_id uuid, p_payload jsonb DEFAULT '{}') RETURNS void LANGUAGE sql AS $$
  INSERT INTO integration.outbox (type, subject_type, subject_id, payload) VALUES (p_type, p_subject, p_id, p_payload) $$;

-- Called after each step of registration. Only the change to active is announced.
CREATE FUNCTION api.refresh_account(p_user uuid) RETURNS text LANGUAGE plpgsql AS $$
DECLARE state text; before text;
BEGIN
  SELECT status INTO before FROM identity.users WHERE id = p_user FOR UPDATE;
  state := api.account_state(p_user);
  IF state IN ('locked', 'erased') OR state IS NULL THEN RETURN state; END IF;
  UPDATE identity.users SET status = CASE state WHEN 'active' THEN 'active' WHEN 'needs_guardian' THEN 'awaiting_guardian' ELSE 'registering' END WHERE id = p_user;
  IF state = 'active' AND before <> 'active' THEN PERFORM api.emit('account.activated', 'user', p_user); END IF;
  RETURN state;
END $$;

-- The guardian has no account. The secret link is the only way in.
CREATE FUNCTION api.find_guardian(p_token_hash bytea) RETURNS TABLE (id uuid, child text, status text, notice text, expires_at timestamptz) LANGUAGE sql STABLE AS $$
  SELECT g.id, split_part(u.display_name, ' ', 1), g.status, n.text, g.expires_at FROM privacy.guardian_consents g JOIN identity.users u ON u.id = g.user_id JOIN privacy.notices n ON n.id = g.notice_id
  WHERE g.token_hash = p_token_hash AND (g.status = 'given' OR (g.status = 'asked' AND g.expires_at > now()))
$$;

CREATE FUNCTION api.decide_guardian(p_consent uuid, p_decision text, p_method text, p_evidence text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE g privacy.guardian_consents;
BEGIN
  SELECT * INTO g FROM privacy.guardian_consents WHERE id = p_consent FOR UPDATE;
  IF p_decision NOT IN ('given', 'declined', 'withdrawn') OR (p_decision = 'withdrawn') <> (g.status = 'given') OR g.status NOT IN ('asked', 'given')
    OR (g.status = 'asked' AND g.expires_at < now()) THEN RAISE EXCEPTION 'this consent cannot be changed like that' USING ERRCODE = 'check_violation'; END IF;
  UPDATE privacy.guardian_consents SET status = p_decision, method = coalesce(p_method, method), evidence = coalesce(p_evidence, evidence),
    given_at = CASE WHEN p_decision = 'given' THEN now() ELSE given_at END, ended_at = CASE WHEN p_decision <> 'given' THEN now() END WHERE id = p_consent;
  PERFORM api.emit('guardian.decided', 'user', g.user_id, jsonb_build_object('decision', p_decision));
  RETURN api.refresh_account(g.user_id);
END $$;
COMMENT ON FUNCTION api.decide_guardian IS 'Given, declined or withdrawn. Withdrawing pauses the account at once';

-- ---------- enrol and pay ----------
CREATE FUNCTION api.make_quote(p_user uuid, p_product uuid) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE pr commerce.prices; q uuid; t bigint;
BEGIN
  PERFORM api.must_be(p_user);
  SELECT x.* INTO pr FROM commerce.prices x JOIN commerce.products p ON p.id = x.product_id AND p.is_active WHERE x.product_id = p_product AND x.valid_from <= now() ORDER BY x.valid_from DESC, x.id DESC LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'nothing to pay for' USING ERRCODE = 'no_data_found'; END IF;
  t := round(pr.amount * pr.tax_percent / 100);
  INSERT INTO commerce.quotes (user_id, product_id, price_id, net, tax, total) VALUES (p_user, p_product, pr.id, pr.amount, t, pr.amount + t) RETURNING id INTO q;
  RETURN q;
END $$;

-- Asking twice returns the same open order.
CREATE FUNCTION api.place_order(p_user uuid, p_quote uuid) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE q commerce.quotes; kind text; o uuid;
BEGIN
  PERFORM api.must_be(p_user);
  PERFORM 1 FROM identity.users WHERE id = p_user FOR UPDATE;
  IF api.account_state(p_user) <> 'active' THEN RAISE EXCEPTION 'account is not active: %', api.account_state(p_user) USING ERRCODE = 'check_violation'; END IF;
  SELECT * INTO q FROM commerce.quotes WHERE id = p_quote AND user_id = p_user;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknown quote' USING ERRCODE = 'no_data_found'; END IF;
  SELECT id INTO o FROM commerce.orders WHERE user_id = p_user AND product_id = q.product_id AND status = 'pending';
  IF o IS NOT NULL THEN RETURN o; END IF;
  IF q.expires_at < now() THEN RAISE EXCEPTION 'quote has expired' USING ERRCODE = 'check_violation'; END IF;
  SELECT p.kind INTO kind FROM commerce.products p WHERE p.id = q.product_id;
  IF kind = 'certificate' THEN
    IF NOT EXISTS (SELECT 1 FROM certification.certificates c JOIN learning.enrolments e ON e.id = c.enrolment_id JOIN commerce.product_courses pc ON pc.course_id = e.course_id AND pc.product_id = q.product_id
      WHERE e.user_id = p_user AND c.status = 'awaiting_fee') THEN RAISE EXCEPTION 'no certificate fee is due' USING ERRCODE = 'check_violation'; END IF;
  ELSE
    IF EXISTS (SELECT 1 FROM commerce.product_courses pc JOIN catalog.courses c ON c.id = pc.course_id WHERE pc.product_id = q.product_id AND c.status <> 'live') THEN RAISE EXCEPTION 'course is not open yet' USING ERRCODE = 'check_violation'; END IF;
    IF NOT EXISTS (SELECT 1 FROM commerce.product_courses pc WHERE pc.product_id = q.product_id AND NOT EXISTS (SELECT 1 FROM learning.enrolments e WHERE e.user_id = p_user AND e.course_id = pc.course_id AND e.status = 'active'))
    THEN RAISE EXCEPTION 'already enrolled' USING ERRCODE = 'check_violation'; END IF;
  END IF;
  INSERT INTO commerce.orders (user_id, product_id, quote_id, total, refund_policy_id) VALUES (p_user, q.product_id, q.id, q.total, (SELECT id FROM commerce.refund_policies WHERE is_active)) RETURNING id INTO o;
  PERFORM api.emit('order.placed', 'order', o);
  RETURN o;
END $$;

CREATE FUNCTION api.enrol(p_user uuid, p_course uuid, p_order uuid) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE e uuid;
BEGIN
  INSERT INTO learning.enrolments (user_id, course_id, version_id, order_id) SELECT p_user, c.id, c.current_version_id, p_order FROM catalog.courses c WHERE c.id = p_course AND c.current_version_id IS NOT NULL
    ON CONFLICT (user_id, course_id) WHERE status = 'active' DO NOTHING RETURNING id INTO e;
  IF e IS NOT NULL THEN PERFORM api.emit('access.granted', 'enrolment', e, jsonb_build_object('course_id', p_course)); END IF;
  RETURN e;
END $$;

CREATE FUNCTION api.enrol_free(p_user uuid, p_course uuid) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE e uuid;
BEGIN
  PERFORM api.must_be(p_user);
  IF api.account_state(p_user) <> 'active' THEN RAISE EXCEPTION 'account is not active: %', api.account_state(p_user) USING ERRCODE = 'check_violation'; END IF;
  IF NOT EXISTS (SELECT 1 FROM catalog.courses WHERE id = p_course AND status = 'live') THEN RAISE EXCEPTION 'course is not open yet' USING ERRCODE = 'check_violation'; END IF;
  IF EXISTS (SELECT 1 FROM commerce.product_courses pc JOIN commerce.products p ON p.id = pc.product_id WHERE pc.course_id = p_course AND p.is_active AND p.kind = 'course') THEN RAISE EXCEPTION 'this course is paid' USING ERRCODE = 'check_violation'; END IF;
  e := api.enrol(p_user, p_course, NULL);
  RETURN coalesce(e, (SELECT id FROM learning.enrolments WHERE user_id = p_user AND course_id = p_course AND status = 'active'));
END $$;

-- Called with facts checked at Razorpay: by the webhook, by the browser's return and by the recheck. Any order, any number of times.
CREATE FUNCTION api.confirm_payment(p_order uuid, p_payment text, p_amount bigint) RETURNS text LANGUAGE plpgsql AS $$
DECLARE o commerce.orders; old commerce.payments; q commerce.quotes; kind text; fy text; n integer; c uuid;
BEGIN
  SELECT * INTO o FROM commerce.orders WHERE id = p_order FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknown order' USING ERRCODE = 'no_data_found'; END IF;
  SELECT * INTO old FROM commerce.payments WHERE provider = 'razorpay' AND provider_payment_id = p_payment;
  IF FOUND THEN RETURN 'already_known'; END IF;
  IF p_amount <> o.total THEN
    INSERT INTO commerce.payments (order_id, provider_payment_id, amount, status) VALUES (o.id, p_payment, p_amount, 'wrong_amount');
    PERFORM api.emit('payment.returned', 'order', o.id, jsonb_build_object('payment', p_payment)); RETURN 'wrong_amount';
  END IF;
  IF o.status NOT IN ('pending', 'expired') THEN
    INSERT INTO commerce.payments (order_id, provider_payment_id, amount, status) VALUES (o.id, p_payment, p_amount, 'extra');
    PERFORM api.emit('payment.returned', 'order', o.id, jsonb_build_object('payment', p_payment)); RETURN 'extra';
  END IF;
  INSERT INTO commerce.payments (order_id, provider_payment_id, amount, status) VALUES (o.id, p_payment, p_amount, 'verified');
  UPDATE commerce.orders SET status = 'paid', paid_at = now(), next_check_at = NULL WHERE id = o.id;

  fy := CASE WHEN extract(month FROM now() AT TIME ZONE 'Asia/Kolkata') >= 4 THEN to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YYYY') || '-' || to_char((now() AT TIME ZONE 'Asia/Kolkata') + interval '1 year', 'YY')
             ELSE to_char((now() AT TIME ZONE 'Asia/Kolkata') - interval '1 year', 'YYYY') || '-' || to_char(now() AT TIME ZONE 'Asia/Kolkata', 'YY') END;
  INSERT INTO commerce.receipt_series AS s (year, last_number) VALUES (fy, 1) ON CONFLICT (year) DO UPDATE SET last_number = s.last_number + 1 RETURNING last_number INTO n;
  SELECT * INTO q FROM commerce.quotes WHERE id = o.quote_id;
  INSERT INTO commerce.receipts (order_id, number, billing_name, net, tax, total) SELECT o.id, 'KA/' || fy || '/' || lpad(n::text, 6, '0'), u.display_name, q.net, q.tax, q.total FROM identity.users u WHERE u.id = o.user_id;

  SELECT p.kind INTO kind FROM commerce.products p WHERE p.id = o.product_id;
  IF kind = 'certificate' THEN
    UPDATE certification.certificates x SET fee_order_id = o.id, status = 'ready' FROM learning.enrolments e JOIN commerce.product_courses pc ON pc.course_id = e.course_id
      WHERE x.enrolment_id = e.id AND e.user_id = o.user_id AND pc.product_id = o.product_id AND x.status = 'awaiting_fee';
  ELSE
    FOR c IN SELECT course_id FROM commerce.product_courses WHERE product_id = o.product_id LOOP PERFORM api.enrol(o.user_id, c, o.id); END LOOP;
  END IF;
  PERFORM api.emit('payment.verified', 'order', o.id);
  RETURN 'verified';
END $$;
COMMENT ON FUNCTION api.confirm_payment IS 'One receipt and one unlock for each order. A second or wrong payment is marked for return';

-- ---------- learn and pass ----------
CREATE FUNCTION api.course_needs(p_enrolment uuid) RETURNS TABLE (requirement text, met boolean) LANGUAGE sql STABLE AS $$
  WITH e AS (SELECT * FROM learning.enrolments WHERE id = p_enrolment)
  SELECT 'recordings', NOT EXISTS (SELECT 1 FROM e JOIN catalog.lessons l ON l.version_id = e.version_id AND l.recording_ref IS NOT NULL
      LEFT JOIN learning.lesson_progress p ON p.enrolment_id = e.id AND p.lesson_id = l.id WHERE coalesce(p.watched_percent, 0) < l.watch_percent)
  UNION ALL SELECT 'exercises', NOT EXISTS (SELECT 1 FROM e JOIN catalog.lessons l ON l.version_id = e.version_id JOIN catalog.exercises x ON x.lesson_id = l.id
      WHERE NOT EXISTS (SELECT 1 FROM learning.lesson_answers a WHERE a.enrolment_id = e.id AND a.exercise_id = x.id AND a.is_correct))
  UNION ALL SELECT 'assessment', EXISTS (SELECT 1 FROM learning.assessment_tries t WHERE t.enrolment_id = p_enrolment AND t.passed)
  UNION ALL SELECT 'project', NOT EXISTS (SELECT 1 FROM e JOIN catalog.projects p ON p.version_id = e.version_id AND p.is_required
      WHERE NOT EXISTS (SELECT 1 FROM learning.project_submissions s WHERE s.enrolment_id = e.id AND s.project_id = p.id AND s.status = 'accepted'))
  UNION ALL SELECT 'recommendation', EXISTS (SELECT 1 FROM learning.recommendations r WHERE r.enrolment_id = p_enrolment)
$$;
COMMENT ON FUNCTION api.course_needs IS 'The five requirements of a completed course, each met or not';

CREATE FUNCTION api.my_enrolment(p_enrolment uuid) RETURNS learning.enrolments LANGUAGE plpgsql AS $$
DECLARE e learning.enrolments;
BEGIN
  SELECT * INTO e FROM learning.enrolments WHERE id = p_enrolment AND user_id = api.me_user() AND status = 'active' FOR UPDATE;
  IF NOT FOUND OR api.account_state(e.user_id) <> 'active' THEN RAISE EXCEPTION 'no access to this course' USING ERRCODE = 'insufficient_privilege'; END IF;
  RETURN e;
END $$;

CREATE FUNCTION api.start_assessment(p_enrolment uuid) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE e learning.enrolments := api.my_enrolment(p_enrolment); last learning.assessment_tries; t uuid;
BEGIN
  IF EXISTS (SELECT 1 FROM api.course_needs(e.id) n WHERE n.requirement IN ('recordings', 'exercises') AND NOT n.met) THEN RAISE EXCEPTION 'finish recordings and exercises first' USING ERRCODE = 'check_violation'; END IF;
  SELECT * INTO last FROM learning.assessment_tries WHERE enrolment_id = e.id ORDER BY number DESC LIMIT 1;
  IF last.id IS NOT NULL AND last.finished_at IS NULL THEN RETURN last.id; END IF;
  IF last.passed THEN RAISE EXCEPTION 'already passed' USING ERRCODE = 'check_violation'; END IF;
  IF EXISTS (SELECT 1 FROM learning.revisions r WHERE r.try_id = last.id AND r.done_at IS NULL) THEN RAISE EXCEPTION 'revise the missed topics first' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO learning.assessment_tries (enrolment_id, assessment_id, number) SELECT e.id, a.id, coalesce(last.number, 0) + 1 FROM catalog.assessments a WHERE a.version_id = e.version_id RETURNING id INTO t;
  IF t IS NULL THEN RAISE EXCEPTION 'this course has no assessment' USING ERRCODE = 'no_data_found'; END IF;
  RETURN t;
END $$;

CREATE FUNCTION api.finish_assessment(p_try uuid) RETURNS TABLE (score numeric, passed boolean) LANGUAGE plpgsql AS $$
DECLARE t learning.assessment_tries; total integer; good integer; s numeric; need integer;
BEGIN
  SELECT * INTO t FROM learning.assessment_tries WHERE id = p_try FOR UPDATE;
  PERFORM api.my_enrolment(t.enrolment_id);
  IF t.finished_at IS NULL THEN
    SELECT count(*), count(*) FILTER (WHERE a.is_correct) INTO total, good FROM catalog.exercises x LEFT JOIN learning.assessment_answers a ON a.exercise_id = x.id AND a.try_id = t.id WHERE x.assessment_id = t.assessment_id;
    IF total = 0 THEN RAISE EXCEPTION 'this assessment has no questions' USING ERRCODE = 'no_data_found'; END IF;
    SELECT pass_percent INTO need FROM catalog.assessments WHERE id = t.assessment_id;
    s := 100.0 * good / total;
    UPDATE learning.assessment_tries x SET score = trunc(s, 2), passed = s >= need, finished_at = now() WHERE x.id = t.id RETURNING x.* INTO t;
    IF NOT t.passed THEN
      INSERT INTO learning.revisions (try_id, lesson_id) SELECT DISTINCT t.id, x.about_lesson_id FROM catalog.exercises x LEFT JOIN learning.assessment_answers a ON a.exercise_id = x.id AND a.try_id = t.id
        WHERE x.assessment_id = t.assessment_id AND NOT coalesce(a.is_correct, false);
    END IF;
    PERFORM api.emit('assessment.finished', 'enrolment', t.enrolment_id, jsonb_build_object('passed', t.passed));
  END IF;
  RETURN QUERY SELECT t.score, t.passed;
END $$;
COMMENT ON FUNCTION api.finish_assessment IS 'Scores a try once. Unanswered questions count as wrong. A failed try lists the topics to revise';

CREATE FUNCTION api.recommend(p_enrolment uuid, p_trainer uuid, p_note text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE open_needs text;
BEGIN
  PERFORM api.staff_must(p_trainer, 'work.mark');
  PERFORM 1 FROM learning.enrolments WHERE id = p_enrolment AND status = 'active' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'no active enrolment' USING ERRCODE = 'no_data_found'; END IF;
  SELECT string_agg(requirement, ', ') INTO open_needs FROM api.course_needs(p_enrolment) WHERE NOT met AND requirement <> 'recommendation';
  IF open_needs IS NOT NULL THEN RAISE EXCEPTION 'still open: %', open_needs USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO learning.recommendations (enrolment_id, trainer_id, note) VALUES (p_enrolment, p_trainer, p_note) ON CONFLICT DO NOTHING;
  UPDATE learning.enrolments SET completed_at = now() WHERE id = p_enrolment AND completed_at IS NULL;
  IF FOUND THEN PERFORM api.emit('course.completed', 'enrolment', p_enrolment); END IF;
  -- a certificate that was waiting for missing work moves on by itself
  PERFORM api.advance_certificate(c.id) FROM certification.certificates c WHERE c.enrolment_id = p_enrolment AND c.status = 'selected';
END $$;
COMMENT ON FUNCTION api.recommend IS 'The trainer recommends a student, which records the completion. It does not issue a certificate';

-- ---------- earn the certificate ----------
CREATE FUNCTION api.certificate_missing(p_certificate uuid) RETURNS text[] LANGUAGE sql STABLE AS $$
  SELECT coalesce(array_agg(n.requirement), '{}') FROM certification.certificates c, api.course_needs(c.enrolment_id) n
  WHERE c.id = p_certificate AND NOT n.met AND NOT EXISTS (SELECT 1 FROM certification.exceptions x WHERE x.certificate_id = c.id AND x.requirement = n.requirement)
$$;

CREATE FUNCTION api.advance_certificate(p_certificate uuid) RETURNS text LANGUAGE plpgsql AS $$
DECLARE c certification.certificates; new_status text;
BEGIN
  SELECT * INTO c FROM certification.certificates WHERE id = p_certificate FOR UPDATE;
  IF c.status NOT IN ('selected', 'awaiting_fee', 'ready') THEN RETURN c.status; END IF;
  new_status := CASE WHEN cardinality(api.certificate_missing(c.id)) > 0 THEN 'selected'
    WHEN c.fee_order_id IS NULL AND EXISTS (SELECT 1 FROM learning.enrolments e JOIN commerce.product_courses pc ON pc.course_id = e.course_id JOIN commerce.products p ON p.id = pc.product_id AND p.kind = 'certificate' AND p.is_active WHERE e.id = c.enrolment_id) THEN 'awaiting_fee'
    ELSE 'ready' END;
  IF new_status <> c.status THEN
    UPDATE certification.certificates SET status = new_status WHERE id = c.id;
    IF new_status = 'awaiting_fee' THEN PERFORM api.emit('certificate.fee_due', 'certificate', c.id); END IF;
  END IF;
  RETURN new_status;
END $$;

CREATE FUNCTION api.select_certificate(p_enrolment uuid, p_staff uuid) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE c uuid;
BEGIN
  PERFORM api.staff_must(p_staff, 'certificates.issue');
  INSERT INTO certification.certificates (enrolment_id, selected_by) SELECT id, p_staff FROM learning.enrolments WHERE id = p_enrolment AND status = 'active'
    ON CONFLICT (enrolment_id) WHERE status NOT IN ('revoked', 'withdrawn') DO NOTHING RETURNING id INTO c;
  IF c IS NULL THEN SELECT id INTO c FROM certification.certificates WHERE enrolment_id = p_enrolment AND status NOT IN ('revoked', 'withdrawn'); END IF;
  IF c IS NULL THEN RAISE EXCEPTION 'no active enrolment' USING ERRCODE = 'no_data_found'; END IF;
  PERFORM api.advance_certificate(c);
  RETURN c;
END $$;

CREATE FUNCTION api.allow_exception(p_certificate uuid, p_requirement text, p_reason text, p_staff uuid) RETURNS text LANGUAGE plpgsql AS $$
BEGIN
  PERFORM api.staff_must(p_staff, 'certificates.override');
  INSERT INTO certification.exceptions (certificate_id, requirement, reason, allowed_by) VALUES (p_certificate, p_requirement, p_reason, p_staff);
  INSERT INTO ops.audit_log (actor_id, actor_kind, action, entity, entity_id, details) VALUES (p_staff, 'staff', 'exception', 'certification.certificates', p_certificate, jsonb_build_object('requirement', p_requirement, 'reason', p_reason));
  RETURN api.advance_certificate(p_certificate);
END $$;
COMMENT ON FUNCTION api.allow_exception IS 'Only for the Operations Head and Super Admin, always with a reason';

CREATE FUNCTION api.issue_certificate(p_certificate uuid, p_staff uuid, p_storage_key text, p_sha256 bytea) RETURNS text LANGUAGE plpgsql AS $$
DECLARE c certification.certificates; state text;
BEGIN
  PERFORM api.staff_must(p_staff, 'certificates.issue');
  state := api.advance_certificate(p_certificate);
  SELECT * INTO c FROM certification.certificates WHERE id = p_certificate;
  IF state = 'issued' THEN RETURN c.public_id; END IF;
  IF state IS DISTINCT FROM 'ready' THEN RAISE EXCEPTION 'certificate is not ready: %', coalesce(state, 'unknown') USING ERRCODE = 'check_violation'; END IF;
  UPDATE certification.certificates SET status = 'issued', issued_by = p_staff, issued_at = now(), storage_key = p_storage_key, sha256 = p_sha256,
    holder_name = (SELECT u.display_name FROM identity.users u JOIN learning.enrolments e ON e.user_id = u.id WHERE e.id = c.enrolment_id) WHERE id = c.id;
  PERFORM api.emit('certificate.issued', 'certificate', c.id);
  RETURN c.public_id;
END $$;

CREATE FUNCTION api.revoke_certificate(p_certificate uuid, p_staff uuid, p_reason text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM api.staff_must(p_staff, 'certificates.override');
  IF length(trim(coalesce(p_reason, ''))) < 10 THEN RAISE EXCEPTION 'a reason is needed' USING ERRCODE = 'check_violation'; END IF;
  UPDATE certification.certificates SET status = 'revoked', revoked_reason = p_reason WHERE id = p_certificate AND status = 'issued';
  IF NOT FOUND THEN RAISE EXCEPTION 'only an issued certificate can be revoked' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO ops.audit_log (actor_id, actor_kind, action, entity, entity_id, details) VALUES (p_staff, 'staff', 'revoke', 'certification.certificates', p_certificate, jsonb_build_object('reason', p_reason));
END $$;

CREATE FUNCTION api.verify_certificate(p_public_id text) RETURNS TABLE (status text, holder_name text, course text, issued_on date) LANGUAGE sql STABLE AS $$
  SELECT CASE c.status WHEN 'issued' THEN 'valid' ELSE c.status END, CASE WHEN c.status = 'issued' THEN c.holder_name END, k.title, (c.issued_at AT TIME ZONE 'Asia/Kolkata')::date
  FROM certification.certificates c JOIN learning.enrolments e ON e.id = c.enrolment_id JOIN catalog.courses k ON k.id = e.course_id
  WHERE c.public_id = upper(trim(p_public_id)) AND c.issued_at IS NOT NULL
$$;
COMMENT ON FUNCTION api.verify_certificate IS 'What anyone sees behind the QR code: name, course, date and whether it is valid';

-- ---------- refund ----------
CREATE FUNCTION api.ask_refund(p_user uuid, p_order uuid, p_reason text) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE o commerce.orders; r uuid;
BEGIN
  PERFORM api.must_be(p_user);
  SELECT * INTO o FROM commerce.orders WHERE id = p_order AND user_id = p_user AND status IN ('paid', 'partly_refunded') FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'no paid order' USING ERRCODE = 'no_data_found'; END IF;
  INSERT INTO commerce.refund_requests (order_id, user_id, reason, facts) VALUES (o.id, p_user, p_reason, jsonb_build_object('days_since_payment', extract(day FROM now() - o.paid_at)::int,
    'courses', (SELECT coalesce(jsonb_agg(jsonb_build_object('course_id', e.course_id, 'needs_met', (SELECT count(*) FROM api.course_needs(e.id) n WHERE n.met), 'completed', e.completed_at IS NOT NULL,
      'certificate', EXISTS (SELECT 1 FROM certification.certificates c WHERE c.enrolment_id = e.id AND c.status = 'issued'))), '[]') FROM learning.enrolments e WHERE e.order_id = o.id))) RETURNING id INTO r;
  PERFORM api.emit('refund.requested', 'refund', r);
  RETURN r;
END $$;

CREATE FUNCTION api.decide_refund(p_request uuid, p_staff uuid, p_amount bigint, p_reason text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE r commerce.refund_requests; rest bigint;
BEGIN
  PERFORM api.staff_must(p_staff, 'refunds.decide');
  SELECT * INTO r FROM commerce.refund_requests WHERE id = p_request AND status = 'open' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'already decided' USING ERRCODE = 'check_violation'; END IF;
  SELECT o.total - coalesce((SELECT sum(x.amount) FROM commerce.refund_requests x WHERE x.order_id = o.id AND x.status IN ('approved', 'processed')), 0) INTO rest FROM commerce.orders o WHERE o.id = r.order_id FOR UPDATE;
  IF p_amount > rest THEN RAISE EXCEPTION 'more than was paid' USING ERRCODE = 'check_violation'; END IF;
  UPDATE commerce.refund_requests SET status = CASE WHEN p_amount IS NULL THEN 'declined' ELSE 'approved' END, amount = p_amount, decided_by = p_staff, decision_reason = p_reason, decided_at = now() WHERE id = r.id;
  PERFORM api.emit('refund.decided', 'refund', r.id, jsonb_build_object('approved', p_amount IS NOT NULL));
  RETURN CASE WHEN p_amount IS NULL THEN 'declined' ELSE 'approved' END;
END $$;
COMMENT ON FUNCTION api.decide_refund IS 'An empty amount declines. Every decision needs a reason, which the student sees';

CREATE FUNCTION api.finish_refund(p_request uuid, p_provider_refund text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE r commerce.refund_requests; o commerce.orders; back bigint; e uuid;
BEGIN
  SELECT * INTO r FROM commerce.refund_requests WHERE id = p_request FOR UPDATE;
  IF r.status = 'processed' THEN RETURN; END IF;
  IF r.status IS DISTINCT FROM 'approved' THEN RAISE EXCEPTION 'refund was not approved' USING ERRCODE = 'check_violation'; END IF;
  UPDATE commerce.refund_requests SET status = 'processed', provider_refund_id = p_provider_refund WHERE id = r.id;
  SELECT * INTO o FROM commerce.orders WHERE id = r.order_id FOR UPDATE;
  SELECT sum(amount) INTO back FROM commerce.refund_requests WHERE order_id = o.id AND status = 'processed';
  UPDATE commerce.orders SET status = CASE WHEN back >= o.total THEN 'refunded' ELSE 'partly_refunded' END WHERE id = o.id;
  IF back >= o.total THEN
    FOR e IN UPDATE learning.enrolments SET status = 'ended' WHERE order_id = o.id AND status = 'active' RETURNING id LOOP PERFORM api.emit('access.ended', 'enrolment', e); END LOOP;
  END IF;
  PERFORM api.emit('refund.processed', 'refund', r.id);
END $$;

-- ---------- publish ----------
CREATE FUNCTION api.missing_hindi(p_version uuid) RETURNS integer LANGUAGE sql STABLE AS $$
  SELECT count(*)::int FROM (
    SELECT 'course_version' AS kind, v.id, 'description' AS field FROM catalog.course_versions v WHERE v.id = p_version
    UNION ALL SELECT 'level', l.id, f FROM catalog.levels l, unnest(ARRAY['title', 'description']) f WHERE l.version_id = p_version
    UNION ALL SELECT 'lesson', l.id, f FROM catalog.lessons l, unnest(ARRAY['title', 'summary']) f WHERE l.version_id = p_version
    UNION ALL SELECT 'project', p.id, 'brief' FROM catalog.projects p WHERE p.version_id = p_version
    UNION ALL SELECT 'exercise', x.id, f FROM catalog.exercises x, unnest(ARRAY['question', 'body']) f WHERE x.level_id IN (SELECT id FROM catalog.levels WHERE version_id = p_version)
      OR x.lesson_id IN (SELECT id FROM catalog.lessons WHERE version_id = p_version) OR x.assessment_id IN (SELECT id FROM catalog.assessments WHERE version_id = p_version)
  ) need WHERE NOT EXISTS (SELECT 1 FROM catalog.translations t WHERE t.entity_type = need.kind AND t.entity_id = need.id AND t.field = need.field AND t.locale = 'hi-IN' AND length(trim(t.text)) > 0)
$$;

CREATE FUNCTION api.submit_version(p_version uuid, p_staff uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM api.staff_must(p_staff, 'content.write');
  IF api.missing_hindi(p_version) > 0 THEN RAISE EXCEPTION 'Hindi texts missing: %', api.missing_hindi(p_version) USING ERRCODE = 'check_violation'; END IF;
  UPDATE catalog.course_versions SET state = 'in_review' WHERE id = p_version AND state IN ('draft', 'returned');
  IF NOT FOUND THEN RAISE EXCEPTION 'only a draft can be submitted' USING ERRCODE = 'check_violation'; END IF;
  PERFORM api.emit('content.submitted', 'course_version', p_version);
END $$;

CREATE FUNCTION api.review_version(p_version uuid, p_staff uuid, p_approve boolean, p_comments text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE v catalog.course_versions;
BEGIN
  PERFORM api.staff_must(p_staff, 'content.publish');
  SELECT * INTO v FROM catalog.course_versions WHERE id = p_version AND state = 'in_review' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'not waiting for review' USING ERRCODE = 'check_violation'; END IF;
  IF v.created_by = p_staff THEN RAISE EXCEPTION 'somebody else must review your work' USING ERRCODE = 'check_violation'; END IF;
  INSERT INTO catalog.version_reviews (version_id, reviewer_id, decision, comments) VALUES (v.id, p_staff, CASE WHEN p_approve THEN 'approved' ELSE 'returned' END, p_comments);
  IF NOT p_approve THEN
    UPDATE catalog.course_versions SET state = 'returned' WHERE id = v.id;
    PERFORM api.emit('content.returned', 'course_version', v.id); RETURN;
  END IF;
  UPDATE catalog.course_versions SET state = 'archived' WHERE course_id = v.course_id AND state = 'published';
  UPDATE catalog.course_versions SET state = 'published', approved_by = p_staff, published_at = now() WHERE id = v.id;
  UPDATE catalog.courses SET current_version_id = v.id WHERE id = v.course_id;
  PERFORM api.emit('content.published', 'course', v.course_id, jsonb_build_object('version_id', v.id));
END $$;
COMMENT ON FUNCTION api.review_version IS 'Approve and publish, or return with comments. The live version stays until then';

-- Unsubscribing from one launch email. Works from the link, without an account.
CREATE FUNCTION api.stop_interest(p_course uuid, p_email_hash bytea) RETURNS void LANGUAGE sql AS $$
  UPDATE crm.course_interest SET unsubscribed_at = coalesce(unsubscribed_at, now()) WHERE course_id = p_course AND email_hash = p_email_hash $$;

CREATE FUNCTION api.open_course(p_course uuid, p_staff uuid) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE first_time boolean;
BEGIN
  PERFORM api.staff_must(p_staff, 'content.publish');
  SELECT first_opened_at IS NULL INTO first_time FROM catalog.courses WHERE id = p_course AND current_version_id IS NOT NULL FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'publish a version first' USING ERRCODE = 'check_violation'; END IF;
  UPDATE catalog.courses SET status = 'live', first_opened_at = coalesce(first_opened_at, now()) WHERE id = p_course;
  IF first_time THEN PERFORM api.emit('course.opened', 'course', p_course); END IF;
  RETURN first_time;
END $$;
COMMENT ON FUNCTION api.open_course IS 'Announces a course only the first time it opens';

-- ---------- expert calls: a lead counts when the CRM has confirmed it ----------
CREATE FUNCTION api.count_lead(p_call uuid) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE q crm.call_requests; l uuid; was timestamptz;
BEGIN
  SELECT * INTO q FROM crm.call_requests WHERE id = p_call FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknown call request' USING ERRCODE = 'no_data_found'; END IF;
  IF q.crm_confirmed_at IS NOT NULL THEN RETURN q.lead_id; END IF;
  IF q.user_id IS NOT NULL THEN
    INSERT INTO crm.leads (user_id, source) VALUES (q.user_id, 'call') ON CONFLICT (user_id) DO UPDATE SET updated_at = now() RETURNING id, counted_at INTO l, was;
  ELSE
    INSERT INTO crm.leads (guest_phone_hash, source) VALUES (q.phone_hash, 'call') ON CONFLICT (guest_phone_hash) DO UPDATE SET updated_at = now() RETURNING id, counted_at INTO l, was;
  END IF;
  UPDATE crm.leads SET kind = 'lead', counted_at = coalesce(counted_at, now()) WHERE id = l;
  UPDATE crm.call_requests SET crm_confirmed_at = now(), lead_id = l WHERE id = q.id;
  INSERT INTO crm.lead_events (lead_id, kind, details) VALUES (l, 'request', jsonb_build_object('reference', q.reference));
  IF was IS NULL THEN PERFORM api.emit('lead.counted', 'lead', l); END IF;
  RETURN l;
END $$;
COMMENT ON FUNCTION api.count_lead IS 'Called when the CRM confirms receipt. Until then a request is saved, but is not a lead';

DO $$ DECLARE f text; BEGIN
  FOR f IN SELECT p.oid::regprocedure::text FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'api' AND p.proname IN ('refresh_account', 'decide_guardian', 'make_quote', 'place_order', 'enrol', 'enrol_free', 'confirm_payment',
    'start_assessment', 'finish_assessment', 'recommend', 'advance_certificate', 'select_certificate', 'allow_exception', 'issue_certificate', 'verify_certificate', 'revoke_certificate', 'find_guardian', 'stop_interest', 'ask_refund', 'decide_refund', 'finish_refund', 'submit_version', 'review_version', 'open_course', 'count_lead', 'account_state', 'level_state', 'my_enrolment')
  LOOP EXECUTE format('ALTER FUNCTION %s SECURITY DEFINER SET search_path = pg_catalog', f); EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC', f); END LOOP;
END $$;

-- Creates next month's partitions. The nightly job calls it, so it is safe to repeat.
CREATE FUNCTION ops.add_partitions(p_month date) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE a date := date_trunc('month', p_month)::date; z date := (date_trunc('month', p_month) + interval '1 month')::date;
BEGIN
  EXECUTE format('CREATE TABLE IF NOT EXISTS learning.attempts_%s PARTITION OF learning.attempts FOR VALUES FROM (%L) TO (%L)', to_char(a, 'YYYYMM'), a, z);
  EXECUTE format('CREATE TABLE IF NOT EXISTS ops.audit_log_%s PARTITION OF ops.audit_log FOR VALUES FROM (%L) TO (%L)', to_char(a, 'YYYYMM'), a, z);
END $$;

-- ===================================================================
-- WHO MAY TOUCH WHAT
--   app     the public website and API
--   worker  queue workers and scheduled jobs
--   staff   the staff console
--   report  read-only reporting, no contact details
-- ===================================================================
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'academy_app')    THEN CREATE ROLE academy_app    NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'academy_worker') THEN CREATE ROLE academy_worker NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'academy_staff')  THEN CREATE ROLE academy_staff  NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'academy_report') THEN CREATE ROLE academy_report NOLOGIN; END IF;
END $$;
GRANT USAGE ON SCHEMA identity, privacy, catalog, profiling, learning, commerce, certification, crm, messaging, integration, ai, ops, api TO academy_app, academy_worker, academy_staff;
GRANT USAGE ON SCHEMA catalog, learning TO academy_report;

GRANT SELECT ON ALL TABLES IN SCHEMA catalog, profiling TO academy_app;
GRANT SELECT, INSERT, UPDATE ON identity.users, identity.user_contacts, identity.logins, identity.verifications, identity.sessions, identity.visitors TO academy_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON learning.learners, learning.course_progress, learning.level_runs, learning.daily_activity, profiling.answers TO academy_app;
GRANT SELECT, INSERT, UPDATE ON learning.attempts, learning.points TO academy_app;
GRANT SELECT, INSERT ON privacy.consents, privacy.requests TO academy_app;
GRANT SELECT ON privacy.notices, privacy.current_consents TO academy_app;
GRANT INSERT, UPDATE ON crm.course_interest TO academy_app;
GRANT SELECT (id, course_id, email_hash) ON crm.course_interest TO academy_app;
GRANT SELECT, INSERT ON privacy.guardian_consents TO academy_app;
GRANT SELECT ON ops.policies, commerce.products, commerce.product_courses, commerce.prices, commerce.refund_policies, commerce.quotes, commerce.orders, commerce.receipts, commerce.refund_requests, learning.enrolments, learning.assessment_tries, learning.recommendations, certification.certificates TO academy_app;
GRANT UPDATE (provider_order_id) ON commerce.orders TO academy_app;
GRANT SELECT, INSERT, UPDATE ON learning.lesson_progress, learning.lesson_answers, learning.assessment_answers, learning.revisions TO academy_app;
GRANT SELECT, INSERT ON learning.project_submissions TO academy_app;
GRANT INSERT ON crm.contact_messages, integration.outbox, integration.incoming, ops.audit_log TO academy_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON integration.idempotency_keys TO academy_app;
GRANT SELECT ON integration.connectors, ai.prompts, ai.budgets, ai.chunks, ops.feature_flags TO academy_app;
GRANT SELECT, INSERT, UPDATE ON ai.conversations, ai.messages, ai.runs, ai.explanations TO academy_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA identity, privacy, catalog, profiling, learning, commerce, certification, crm, messaging, integration, ai, ops TO academy_worker;

GRANT SELECT ON ALL TABLES IN SCHEMA identity, privacy, catalog, profiling, learning, commerce, certification, crm, messaging, integration, ai, ops TO academy_staff;
REVOKE SELECT ON identity.sessions, identity.verifications, identity.visitors FROM academy_staff;
GRANT INSERT, UPDATE ON crm.leads, crm.call_requests, crm.contact_messages, commerce.products, commerce.prices, commerce.refund_policies, ops.policies, privacy.requests, ai.reviews, ai.prompts, ai.budgets, ai.eval_cases, ops.feature_flags, identity.staff, identity.branches TO academy_staff;
GRANT UPDATE (status, marked_by, marks, comments, marked_at) ON learning.project_submissions TO academy_staff;
GRANT INSERT, DELETE ON commerce.product_courses TO academy_staff;
GRANT INSERT ON crm.lead_events, privacy.consents, integration.outbox, ops.audit_log TO academy_staff;
GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA catalog, profiling TO academy_staff;
REVOKE INSERT, UPDATE, DELETE ON profiling.answers, catalog.version_reviews FROM academy_staff;
GRANT INSERT, DELETE ON identity.staff_roles, identity.role_permissions TO academy_staff;

GRANT SELECT ON ALL TABLES IN SCHEMA catalog TO academy_report;
GRANT SELECT ON learning.course_progress, learning.level_runs, learning.attempts, learning.daily_activity TO academy_report;

-- Row level security: the public application only ever sees the learner it is serving.
-- It runs SET LOCAL app.learner_id = '...' and SET LOCAL app.user_id = '...' at the start of each transaction.
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['learning.course_progress', 'learning.level_runs', 'learning.attempts', 'learning.points', 'learning.daily_activity', 'profiling.answers', 'privacy.consents', 'ai.conversations'] LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY own_rows ON %s TO academy_app USING (learner_id = api.me_learner()) WITH CHECK (learner_id = api.me_learner())', t);
    EXECUTE format('CREATE POLICY everyone ON %s TO academy_worker, academy_staff, academy_report USING (true) WITH CHECK (true)', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['privacy.requests', 'privacy.guardian_consents', 'learning.enrolments', 'commerce.quotes', 'commerce.orders', 'commerce.refund_requests'] LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY own_rows ON %s TO academy_app USING (user_id = api.me_user()) WITH CHECK (user_id = api.me_user())', t);
    EXECUTE format('CREATE POLICY everyone ON %s TO academy_worker, academy_staff USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['learning.lesson_progress', 'learning.lesson_answers', 'learning.assessment_tries', 'learning.project_submissions', 'learning.recommendations', 'certification.certificates'] LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY own_rows ON %s TO academy_app USING (enrolment_id IN (SELECT id FROM learning.enrolments WHERE user_id = api.me_user()))', t);
    EXECUTE format('CREATE POLICY everyone ON %s TO academy_worker, academy_staff USING (true) WITH CHECK (true)', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['learning.assessment_answers', 'learning.revisions'] LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY own_rows ON %s TO academy_app USING (try_id IN (SELECT id FROM learning.assessment_tries))', t);
    EXECUTE format('CREATE POLICY everyone ON %s TO academy_worker, academy_staff USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
ALTER TABLE commerce.receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_rows ON commerce.receipts TO academy_app USING (order_id IN (SELECT id FROM commerce.orders));
CREATE POLICY everyone ON commerce.receipts TO academy_worker, academy_staff USING (true) WITH CHECK (true);
-- A finished try cannot be edited afterwards.
CREATE POLICY only_open_tries ON learning.assessment_answers AS RESTRICTIVE FOR INSERT TO academy_app WITH CHECK (EXISTS (SELECT 1 FROM learning.assessment_tries t WHERE t.id = try_id AND t.finished_at IS NULL));
CREATE POLICY only_open_tries_edit ON learning.assessment_answers AS RESTRICTIVE FOR UPDATE TO academy_app USING (EXISTS (SELECT 1 FROM learning.assessment_tries t WHERE t.id = try_id AND t.finished_at IS NULL));
ALTER TABLE learning.learners ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_rows ON learning.learners TO academy_app USING (id = api.me_learner() OR user_id = api.me_user()) WITH CHECK (id = api.me_learner());
CREATE POLICY everyone ON learning.learners TO academy_worker, academy_staff USING (true) WITH CHECK (true);
ALTER TABLE ai.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_rows ON ai.messages TO academy_app USING (EXISTS (SELECT 1 FROM ai.conversations c WHERE c.id = conversation_id AND c.learner_id = api.me_learner()));
CREATE POLICY everyone ON ai.messages TO academy_worker, academy_staff USING (true) WITH CHECK (true);

-- Merging and erasing touch rows of two learners, so they run with the owner's rights and are granted by name.
ALTER FUNCTION api.claim_learner(uuid, uuid) SECURITY DEFINER SET search_path = pg_catalog;
ALTER FUNCTION api.erase_user(uuid)          SECURITY DEFINER SET search_path = pg_catalog;
REVOKE EXECUTE ON FUNCTION api.claim_learner(uuid, uuid), api.erase_user(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION api.claim_learner(uuid, uuid) TO academy_app;
GRANT EXECUTE ON FUNCTION api.erase_user(uuid) TO academy_worker;
GRANT EXECUTE ON FUNCTION api.account_state(uuid), api.level_state(uuid, uuid) TO academy_app, academy_worker, academy_staff, academy_report;
GRANT EXECUTE ON FUNCTION api.refresh_account(uuid), api.decide_guardian(uuid, text, text, text), api.confirm_payment(uuid, text, bigint) TO academy_app, academy_worker;
GRANT EXECUTE ON FUNCTION api.make_quote(uuid, uuid), api.place_order(uuid, uuid), api.enrol_free(uuid, uuid), api.start_assessment(uuid), api.finish_assessment(uuid), api.verify_certificate(text), api.find_guardian(bytea), api.stop_interest(uuid, bytea), api.ask_refund(uuid, uuid, text) TO academy_app;
GRANT EXECUTE ON FUNCTION api.recommend(uuid, uuid, text), api.select_certificate(uuid, uuid), api.allow_exception(uuid, text, text, uuid), api.issue_certificate(uuid, uuid, text, bytea), api.revoke_certificate(uuid, uuid, text), api.decide_refund(uuid, uuid, bigint, text),
  api.submit_version(uuid, uuid), api.review_version(uuid, uuid, boolean, text), api.open_course(uuid, uuid) TO academy_staff;
GRANT EXECUTE ON FUNCTION api.finish_refund(uuid, text), api.count_lead(uuid), api.advance_certificate(uuid) TO academy_worker;

-- ===================================================================
-- STARTING VALUES
-- ===================================================================
INSERT INTO identity.roles VALUES
  ('counsellor', 'Talks to learners and works their own leads'), ('manager', 'Sees a branch, assigns leads'),
  ('trainer', 'Drafts lessons in English and Hindi, marks work, recommends students'), ('academy_head', 'Reviews and publishes lessons'), ('administrator', 'Selects completed work and issues certificates'),
  ('operations_head', 'Decides refunds, prices and exceptions'), ('privacy_officer', 'Handles data requests'), ('super_admin', 'Everything, including staff and connectors');
INSERT INTO identity.permissions VALUES
  ('leads.read', 'See leads'), ('leads.write', 'Update leads and calls'), ('leads.assign', 'Give a lead to a colleague'), ('contacts.reveal', 'See a full email or phone number, always logged'),
  ('content.write', 'Write drafts'), ('content.publish', 'Approve and publish'), ('ai.manage', 'Change prompts, budgets and tests'),
  ('privacy.handle', 'Answer data requests'), ('connectors.manage', 'Change connectors and retry deliveries'), ('staff.manage', 'Add staff and give roles'), ('reports.read', 'See reports'),
  ('work.mark', 'Mark projects and recommend students'), ('certificates.issue', 'Select completed work and issue certificates'), ('certificates.override', 'Waive a requirement with a reason'),
  ('orders.read', 'See orders and receipts'), ('refunds.decide', 'Approve or decline refunds'), ('prices.manage', 'Set prices, bundles and refund rules');
INSERT INTO identity.role_permissions VALUES
  ('counsellor', 'leads.read'), ('counsellor', 'leads.write'), ('counsellor', 'contacts.reveal'),
  ('manager', 'leads.read'), ('manager', 'leads.write'), ('manager', 'leads.assign'), ('manager', 'contacts.reveal'), ('manager', 'reports.read'),
  ('trainer', 'content.write'), ('trainer', 'work.mark'), ('academy_head', 'content.write'), ('academy_head', 'content.publish'), ('academy_head', 'reports.read'),
  ('administrator', 'certificates.issue'), ('administrator', 'orders.read'), ('operations_head', 'certificates.issue'), ('operations_head', 'certificates.override'), ('operations_head', 'orders.read'), ('operations_head', 'refunds.decide'), ('operations_head', 'prices.manage'), ('operations_head', 'reports.read'),
  ('privacy_officer', 'privacy.handle'), ('privacy_officer', 'contacts.reveal'),
  ('privacy_officer', 'reports.read');
INSERT INTO identity.role_permissions SELECT 'super_admin', code FROM identity.permissions;
INSERT INTO ops.policies (code, value, is_decided, note) VALUES
  ('signup.contacts', '["email", "phone"]', false, 'Which contacts must be confirmed before an account is active. The flow starts with any one of Google, mobile or email'),
  ('guardian.methods', '["existing_verified_account", "id_token_service", "in_person"]', false, 'How a guardian may prove identity and age');
INSERT INTO commerce.refund_policies (version, text) VALUES (1, 'To be decided: window, progress limit, partial refunds, effect on certificates and bundles');
-- Periods are starting proposals. Have them confirmed by whoever is responsible for privacy.
INSERT INTO privacy.retention_rules VALUES
  ('identity.verifications', '1 day', 'created_at', 'delete', 'Only needed while a code is being checked'),
  ('identity.sessions', '30 days', 'expires_at', 'delete', 'Shows recent devices, then has no use'),
  ('identity.visitors', '180 days', 'last_seen_at', 'delete', 'Progress of people who never came back. Deletes their learner row, which takes the rest with it'),
  ('integration.idempotency_keys', '1 day', 'created_at', 'delete', 'Covers retries only'),
  ('integration.outbox', '90 days', 'published_at', 'delete', 'Lets us replay events after a problem'),
  ('integration.incoming', '90 days', 'received_at', 'delete', 'Lets us replay webhooks after a problem'),
  ('messaging.messages', '1 year', 'created_at', 'delete', 'Proof of what was sent'),
  ('ai.conversations', '180 days', 'last_message_at', 'delete', 'Lets a learner return to a chat'),
  ('ai.runs', '2 years', 'created_at', 'delete', 'Cost history, holds no text'),
  ('crm.call_requests', '2 years', 'updated_at', 'delete', 'Follow-up of a personal request'),
  ('crm.course_interest', '1 year', 'notified_at', 'delete', 'Has no use after the launch email'),
  ('commerce.quotes', '30 days', 'expires_at', 'delete', 'Quotes that never became an order'),
  ('commerce.orders', '8 years', 'paid_at', 'archive', 'Accounts and tax. Confirm the period with your accountant'),
  ('learning.project_submissions', '1 year', 'marked_at', 'delete', 'Lets a student appeal a mark'),
  ('privacy.guardian_consents', '3 years', 'ended_at', 'delete', 'Proof of consent'),
  ('crm.contact_messages', '1 year', 'created_at', 'delete', 'Follow-up of a question'),
  ('identity.users', '3 years', 'last session', 'anonymise', 'Profile unused for a long time, after a warning'),
  ('learning.attempts', '2 years', 'answered_at', 'archive', 'Improves exercises, archived without learner ids'),
  ('ops.audit_log', '3 years', 'created_at', 'archive', 'Proof of who saw personal data');
