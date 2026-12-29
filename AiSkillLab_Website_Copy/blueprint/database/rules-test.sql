-- Proves the business rules on an empty database that has schema.sql loaded.
--   createdb academy_test && psql -v ON_ERROR_STOP=1 -d academy_test -f schema.sql -f rules-test.sql
-- Everything is rolled back at the end.
BEGIN;
CREATE SCHEMA t;
CREATE FUNCTION t.fails(p_sql text, p_like text) RETURNS boolean LANGUAGE plpgsql AS $$
BEGIN EXECUTE p_sql; RETURN false; EXCEPTION WHEN OTHERS THEN IF SQLERRM LIKE p_like THEN RETURN true; END IF; RAISE; END $$;
CREATE FUNCTION t.be(p_learner uuid, p_user uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $$ SELECT set_config('app.learner_id', coalesce(p_learner::text, ''), true), set_config('app.user_id', coalesce(p_user::text, ''), true) $$;
CREATE FUNCTION t.id(n int) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$ SELECT ('00000000-0000-7000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
CREATE FUNCTION t.level(n int) RETURNS uuid LANGUAGE sql AS $$ SELECT id FROM catalog.levels WHERE number = n AND version_id = t.id(20) $$;
CREATE FUNCTION t.play(p_learner uuid, n int, p_slip boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE run uuid := api.start_level(p_learner, t.level(n)); e uuid;
BEGIN
  FOREACH e IN ARRAY (SELECT exercise_ids FROM learning.level_runs WHERE id = run) LOOP
    IF p_slip THEN INSERT INTO learning.attempts (run_id, learner_id, exercise_id, answer, is_correct, try_number) VALUES (run, p_learner, e, '"x"', false, 1); END IF;
    INSERT INTO learning.attempts (run_id, learner_id, exercise_id, answer, is_correct, try_number) VALUES (run, p_learner, e, '"a"', true, CASE WHEN p_slip THEN 2 ELSE 1 END);
  END LOOP;
  PERFORM api.finish_level(run);
  RETURN run;
END $$;

CREATE FUNCTION t.as_user(u uuid) RETURNS void LANGUAGE sql AS $$ SELECT set_config('app.user_id', u::text, true) $$;

-- one course, five open levels, five that need a profile
INSERT INTO identity.users (id, kind, display_name) VALUES (t.id(1), 'staff', 'Writer'), (t.id(2), 'staff', 'Reviewer'), (t.id(3), 'learner', 'Meera');
INSERT INTO identity.staff (user_id, sso_subject, work_email) VALUES (t.id(1), 'a', 'a@x.co'), (t.id(2), 'b', 'b@x.co');
INSERT INTO catalog.categories VALUES (t.id(10), 'digital', 'Digital', 'd', '#234B85', 1);
INSERT INTO catalog.courses (id, category_id, slug, title, brand_color, position) VALUES (t.id(11), t.id(10), 'gmail', 'Gmail', '#EA4335', 1), (t.id(12), t.id(10), 'canva', 'Canva', '#00C4CC', 2);
INSERT INTO catalog.course_versions (id, course_id, version, highlight, promo, description, difficulty, outcomes, created_by, approved_by, state, published_at)
  VALUES (t.id(20), t.id(11), 1, 'h', 'p', 'd', 'Beginner', '{o}', t.id(1), t.id(2), 'published', now());
UPDATE catalog.courses SET current_version_id = t.id(20), status = 'live' WHERE id = t.id(11);
INSERT INTO catalog.levels (version_id, course_id, number, kind, access, title, description, teach_line) SELECT t.id(20), t.id(11), n, 'teach', 'open', 't', 'd', 'line' FROM generate_series(1, 5) n;
INSERT INTO catalog.levels (version_id, course_id, number, kind, access, title, description, points, draw_from, draw_count)
  SELECT t.id(20), t.id(11), n, CASE n WHEN 10 THEN 'challenge' ELSE 'practice' END, 'profile', 't', 'd', 15, CASE n WHEN 10 THEN '{1,2,3,4,5}'::smallint[] ELSE ARRAY[n - 5, n - 4]::smallint[] END, CASE n WHEN 10 THEN 10 ELSE 6 END FROM generate_series(6, 10) n;
INSERT INTO catalog.exercises (level_id, position, type, question, body, answer_key, why) SELECT l.id, p, 'pick', 'q', '{"options":["a","b","c"]}', '"a"', 'w' FROM catalog.levels l, generate_series(1, 3) p WHERE l.kind = 'teach';
INSERT INTO privacy.notices (id, purpose, version, locale, text) VALUES (t.id(30), 'contact_me', 1, 'en-IN', 'Kanan may contact me'), (t.id(31), 'terms', 1, 'en-IN', 'Terms'), (t.id(32), 'call_back', 1, 'en-IN', 'Call me'), (t.id(33), 'guardian', 1, 'en-IN', 'My child may learn'), (t.id(34), 'course_interest', 1, 'en-IN', 'Tell me');
INSERT INTO learning.learners (id) VALUES (t.id(40)), (t.id(41)), (t.id(42));

DO $$ DECLARE run uuid; r record; x int; BEGIN
  PERFORM t.be(t.id(40));
  ASSERT t.fails(format('SELECT api.start_level(%L, %L)', t.id(40), t.level(2)), '%finish_previous%'), 'levels open in order';
  run := api.start_level(t.id(40), t.level(1));
  ASSERT t.fails(format('SELECT api.finish_level(%L)', run), '%not finished%'), 'a level without answers does not count';
  run := t.play(t.id(40), 1);
  SELECT * INTO r FROM api.finish_level(run);
  ASSERT r.already_counted AND r.points_earned = 15 AND r.highest_level = 1, 'counting twice changes nothing';
  ASSERT (SELECT sum(points) FROM learning.points WHERE learner_id = t.id(40)) = 15, 'first level: 10 and 5 for no slips';
  PERFORM t.play(t.id(40), 1, true);
  ASSERT (SELECT sum(points) FROM learning.points WHERE learner_id = t.id(40)) = 20, 'a repeat with slips earns 5';
  FOR x IN 2..5 LOOP PERFORM t.play(t.id(40), x); END LOOP;
  ASSERT api.level_state(t.id(40), t.level(6)) = 'needs_profile', 'the gate stands after level 5';
  ASSERT t.fails(format('SELECT api.start_level(%L, %L)', t.id(40), t.level(6)), '%needs_profile%'), 'the gate cannot be walked around';
  ASSERT (SELECT count(*) FROM integration.outbox WHERE type = 'level.finished') = 6, 'one event for each finished run';

  INSERT INTO identity.user_contacts (user_id, channel, value_enc, value_hash, value_hint, verified_at) VALUES (t.id(3), 'email', '\x01', '\xe1', 'm•••@x.co', now());
  ASSERT api.claim_learner(t.id(40), t.id(3)) = t.id(40), 'the first device simply becomes the profile';
  ASSERT api.level_state(t.id(40), t.level(6)) = 'needs_profile', 'email alone is not enough';
  INSERT INTO identity.user_contacts (user_id, channel, value_enc, value_hash, value_hint, verified_at) VALUES (t.id(3), 'phone', '\x02', '\xf1', '•••210', now());
  ASSERT api.refresh_account(t.id(3)) = 'needs_profile', 'contacts alone do not finish a registration';
  UPDATE identity.users SET profile_done_at = now() WHERE id = t.id(3); UPDATE learning.learners SET age_band = '18_plus' WHERE id = t.id(40);
  ASSERT api.refresh_account(t.id(3)) = 'needs_terms' AND api.level_state(t.id(40), t.level(6)) = 'needs_profile', 'terms must be accepted';
  INSERT INTO privacy.consents (learner_id, notice_id, purpose, granted, source) VALUES (t.id(40), t.id(31), 'terms', true, 'join_form');
  ASSERT api.refresh_account(t.id(3)) = 'active' AND api.refresh_account(t.id(3)) = 'active', 'registration complete';
  ASSERT (SELECT count(*) FROM integration.outbox WHERE type = 'account.activated') = 1, 'an account becomes active once';
  ASSERT api.level_state(t.id(40), t.level(6)) = 'open', 'an active account opens the gate';
  run := t.play(t.id(40), 6);
  ASSERT (SELECT cardinality(exercise_ids) FROM learning.level_runs WHERE id = run) = 6, 'practice deals six exercises';

  PERFORM t.be(t.id(41)); PERFORM t.play(t.id(41), 1);
  SELECT sum(points) INTO x FROM learning.points WHERE learner_id IN (t.id(40), t.id(41));
  ASSERT t.fails(format('SELECT api.claim_learner(%L, %L)', t.id(42), t.id(3)), '%not your progress%'), 'nobody can take another visitor''s progress';
  ASSERT api.claim_learner(t.id(41), t.id(3)) = t.id(40), 'a second device joins the same profile';
  ASSERT (SELECT highest_level FROM learning.course_progress WHERE learner_id = t.id(40)) = 6, 'merging never lowers progress';
  ASSERT (SELECT sum(points) FROM learning.points WHERE learner_id = t.id(40)) = x AND (SELECT sum(points) FROM learning.daily_activity WHERE learner_id = t.id(40)) = x, 'merging keeps every point once';
  ASSERT t.fails(format('SELECT api.claim_learner(%L, %L)', t.id(41), t.id(3)), '%already belongs%'), 'progress can be claimed once';
END $$;

DO $$ DECLARE a record; b record; BEGIN
  DELETE FROM learning.daily_activity WHERE learner_id = t.id(42);
  INSERT INTO learning.daily_activity SELECT t.id(42), date '2026-12-24' - g, 1, 10 FROM unnest(ARRAY[1, 2, 3, 5]) g;
  ASSERT api.streak(t.id(42), '2026-12-24') = 3 AND api.streak(t.id(42), '2026-12-25') = 0, 'a streak survives today being empty, not a missed day';
  ASSERT api.streak(t.id(41), '2026-12-24') = 0, 'no activity, no streak';

  ASSERT NOT api.may_message(t.id(3), '\xe1', 'email', 'promotional') AND api.may_message(t.id(3), '\xe1', 'email', 'security'), 'no consent: codes yes, offers no';
  INSERT INTO privacy.consents (learner_id, notice_id, purpose, granted, source) VALUES (t.id(40), t.id(30), 'contact_me', true, 'join_form');
  ASSERT api.may_message(t.id(3), '\xe1', 'email', 'promotional'), 'consent opens offers';
  INSERT INTO privacy.consents (learner_id, notice_id, purpose, granted, source) VALUES (t.id(40), t.id(30), 'contact_me', false, 'profile_page');
  ASSERT NOT api.may_message(t.id(3), '\xe1', 'email', 'promotional'), 'the newest choice counts';
  INSERT INTO messaging.suppressions VALUES ('\xe1', 'email', 'bounce');
  ASSERT NOT api.may_message(t.id(3), '\xe1', 'email', 'service'), 'a dead address gets nothing';
  ASSERT t.fails('UPDATE privacy.consents SET granted = true', '%append-only%') AND t.fails('DELETE FROM privacy.consents', '%append-only%'), 'consent history cannot be rewritten';

  ASSERT t.fails(format('SELECT api.request_call(''KA-ABCDEFGH'', NULL, ''M'', ''\x01'', ''\xf1'', ''\x01'', ''\xe1'', ''V'', ''IELTS'', NULL, ''2026-12-28'', ''morning'', %L)', t.id(32)), '%confirm your phone%'), 'a guest confirms the phone first';
  INSERT INTO identity.verifications (id, purpose, step, contact_hash, completed_at) VALUES (t.id(60), 'call', 'phone', '\xf1', now());
  ASSERT t.fails(format('SELECT api.request_call(''KA-ABCDEFGH'', NULL, ''M'', ''\x01'', ''\xf1'', ''\x01'', ''\xe1'', ''V'', ''IELTS'', NULL, ''2026-12-28'', ''morning'', %L, %L)', t.id(30), t.id(60)), '%agreement%'), 'no call request without agreement';
  SELECT * INTO a FROM api.request_call('KA-ABCDEFGH', NULL, 'Meera', '\x01', '\xf1', '\x01', '\xe1', 'Vadodara', 'IELTS', NULL, '2026-12-28', 'morning', t.id(32), t.id(60));
  SELECT * INTO b FROM api.request_call('KA-JKMNPQRS', NULL, 'Meera', '\x01', '\xf1', '\x01', '\xe1', 'Vadodara', 'IELTS', NULL, '2026-12-29', 'evening', t.id(32), t.id(60));
  ASSERT (SELECT count(*) FROM crm.leads) = 0, 'a saved request is not a lead yet';
  PERFORM api.count_lead(id) FROM crm.call_requests; PERFORM api.count_lead(id) FROM crm.call_requests;
  ASSERT (SELECT count(*) FROM crm.leads WHERE kind = 'lead') = 1 AND (SELECT count(*) FROM integration.outbox WHERE type = 'lead.counted') = 1, 'it counts once the CRM confirms';
  ASSERT a.created AND NOT b.created AND b.reference = 'KA-ABCDEFGH', 'asking again updates the open call request';

  ASSERT t.fails(format('INSERT INTO identity.user_contacts (user_id, channel, value_enc, value_hash, value_hint, verified_at) VALUES (%L, ''email'', ''\x01'', ''\xe1'', ''h'', now())', t.id(1)), '%one_email%'), 'one profile per email';
  ASSERT t.fails('INSERT INTO messaging.templates (code, channel, locale, version, category, body, is_active) VALUES (''code'', ''sms'', ''en-IN'', 1, ''security'', ''b'', true)', '%check%'), 'no SMS text without a DLT id';
  ASSERT t.fails(format('INSERT INTO catalog.course_versions (course_id, version, highlight, promo, description, difficulty, outcomes, created_by, approved_by, state, published_at) VALUES (%L, 1, ''h'', ''p'', ''d'', ''B'', ''{o}'', %L, %L, ''published'', now())', t.id(12), t.id(1), t.id(1)), '%check%'), 'nobody approves their own text';
END $$;

-- the student journey from registration to certificate
INSERT INTO identity.users (id, kind, display_name, profile_done_at) VALUES (t.id(4), 'learner', 'Ravi', now()), (t.id(5), 'staff', 'Trainer', NULL), (t.id(6), 'staff', 'Administrator', NULL), (t.id(7), 'staff', 'Operations', NULL), (t.id(8), 'staff', 'Head', NULL);
INSERT INTO identity.staff (user_id, sso_subject, work_email) SELECT t.id(n), n::text, n || '@x.co' FROM generate_series(5, 8) n;
INSERT INTO identity.staff_roles (staff_id, role_code) VALUES (t.id(5), 'trainer'), (t.id(6), 'administrator'), (t.id(7), 'operations_head'), (t.id(8), 'academy_head');
INSERT INTO learning.learners (id, user_id, age_band) VALUES (t.id(43), t.id(4), 'under_18');
INSERT INTO identity.user_contacts (user_id, channel, value_enc, value_hash, value_hint, verified_at) VALUES (t.id(4), 'email', '\x01', '\xe4', 'h', now()), (t.id(4), 'phone', '\x01', '\xf4', 'h', now());
INSERT INTO privacy.consents (learner_id, notice_id, purpose, granted, source) VALUES (t.id(43), t.id(31), 'terms', true, 'join_form');
INSERT INTO catalog.lessons (id, version_id, number, title, summary, recording_ref, recording_secs) VALUES (t.id(70), t.id(20), 1, 'One', 's', 'lms-1', 600), (t.id(71), t.id(20), 2, 'Two', 's', 'lms-2', 600);
INSERT INTO catalog.assessments (id, version_id) VALUES (t.id(72), t.id(20));
INSERT INTO catalog.projects (id, version_id, brief) VALUES (t.id(73), t.id(20), 'Build it');
INSERT INTO catalog.exercises (id, lesson_id, position, type, question, body, answer_key) VALUES (t.id(74), t.id(70), 1, 'pick', 'q', '{"options":["a"]}', '"a"');
INSERT INTO catalog.exercises (id, assessment_id, about_lesson_id, position, type, question, body, answer_key) SELECT t.id(80 + n), t.id(72), CASE WHEN n <= 3 THEN t.id(70) ELSE t.id(71) END, n, 'pick', 'q', '{"options":["a"]}', '"a"' FROM generate_series(1, 5) n;
INSERT INTO commerce.products (id, kind, name) VALUES (t.id(90), 'course', 'Gmail'), (t.id(91), 'certificate', 'Certificate');
INSERT INTO commerce.product_courses VALUES (t.id(90), t.id(11)), (t.id(91), t.id(11));
INSERT INTO commerce.prices (product_id, amount, tax_percent) VALUES (t.id(90), 100000, 18), (t.id(91), 50000, 18);

DO $$ DECLARE g uuid := t.id(100); q uuid; o uuid; o2 uuid; e uuid; tr uuid; c uuid; r record; rq uuid; id text; BEGIN
  PERFORM t.be(t.id(43), t.id(4));
  ASSERT api.refresh_account(t.id(4)) = 'needs_guardian', 'a guardian is needed';
  ASSERT (SELECT status FROM identity.users WHERE identity.users.id = t.id(4)) = 'awaiting_guardian', 'under 18 waits for a guardian';
  q := api.make_quote(t.id(4), t.id(90));
  ASSERT t.fails(format('SELECT api.place_order(%L, %L)', t.id(4), q), '%needs_guardian%'), 'nobody buys before registration is complete';
  INSERT INTO privacy.guardian_consents (id, user_id, name_enc, contact_enc, contact_hash, token_hash, notice_id) VALUES (g, t.id(4), '\x01', '\x01', '\x01', '\x01', t.id(33));
  ASSERT t.fails(format('SELECT api.decide_guardian(%L, ''given'', NULL, NULL)', g), '%check%'), 'consent needs proof';
  ASSERT api.decide_guardian(g, 'given', 'in_person', 'seen by Asha') = 'active', 'guardian consent activates the account';

  ASSERT t.fails(format('SELECT api.enrol_free(%L, %L)', t.id(4), t.id(11)), '%paid%'), 'a paid course is not free';
  ASSERT (SELECT total FROM commerce.quotes WHERE commerce.quotes.id = q) = 118000, 'the quote adds tax';
  o := api.place_order(t.id(4), q); o2 := api.place_order(t.id(4), api.make_quote(t.id(4), t.id(90)));
  ASSERT o = o2 AND NOT EXISTS (SELECT 1 FROM learning.enrolments WHERE user_id = t.id(4)), 'one open order, no access while it is pending';
  ASSERT api.confirm_payment(o, 'pay_0', 1) = 'wrong_amount', 'a wrong amount is noticed';
  ASSERT (SELECT status FROM commerce.orders WHERE commerce.orders.id = o) = 'pending', 'a wrong amount unlocks nothing';
  ASSERT api.confirm_payment(o, 'pay_1', 118000) = 'verified' AND api.confirm_payment(o, 'pay_1', 118000) = 'already_known' AND api.confirm_payment(o, 'pay_2', 118000) = 'extra', 'webhook, browser and recheck may all report';
  ASSERT (SELECT count(*) FROM commerce.receipts) = 1 AND (SELECT count(*) FROM learning.enrolments WHERE user_id = t.id(4)) = 1 AND (SELECT number LIKE 'KA/____-__/000001' FROM commerce.receipts), 'one receipt, one enrolment';
  ASSERT t.fails(format('SELECT api.place_order(%L, %L)', t.id(4), api.make_quote(t.id(4), t.id(90))), '%already enrolled%'), 'nobody pays twice';
  SELECT learning.enrolments.id INTO e FROM learning.enrolments WHERE user_id = t.id(4);

  INSERT INTO learning.lesson_progress VALUES (e, t.id(70), 100), (e, t.id(71), 79);
  INSERT INTO learning.lesson_answers VALUES (e, t.id(74), '"a"', true);
  ASSERT t.fails(format('SELECT api.start_assessment(%L)', e), '%recordings%'), '79 percent is not enough';
  UPDATE learning.lesson_progress SET watched_percent = 80 WHERE lesson_id = t.id(71);
  tr := api.start_assessment(e);
  INSERT INTO learning.assessment_answers SELECT tr, t.id(80 + n), '"a"', n <= 3 FROM generate_series(1, 4) n;
  SELECT * INTO r FROM api.finish_assessment(tr);
  ASSERT r.score = 60 AND NOT r.passed AND (SELECT array_agg(lesson_id) FROM learning.revisions) = ARRAY[t.id(71)], '60 percent fails and names the topic';
  ASSERT t.fails(format('SELECT api.start_assessment(%L)', e), '%revise%'), 'revise before the next try';
  UPDATE learning.revisions SET done_at = now(); tr := api.start_assessment(e);
  INSERT INTO learning.assessment_answers SELECT tr, t.id(80 + n), '"a"', n <= 4 FROM generate_series(1, 5) n;
  SELECT * INTO r FROM api.finish_assessment(tr); ASSERT r.score = 80 AND r.passed, 'exactly 80 percent passes';

  PERFORM t.as_user(t.id(5));
  ASSERT t.fails(format('SELECT api.recommend(%L, %L, NULL)', e, t.id(5)), '%project%'), 'the project is still open';
  PERFORM t.as_user(t.id(6)); c := api.select_certificate(e, t.id(6));
  ASSERT api.certificate_missing(c) @> ARRAY['project', 'recommendation'] AND (SELECT status FROM certification.certificates WHERE certification.certificates.id = c) = 'selected', 'passing alone gives no certificate';
  ASSERT t.fails(format('SELECT api.allow_exception(%L, ''project'', ''please, it is urgent'', %L)', c, t.id(6)), '%override%'), 'an administrator cannot waive a requirement';
  INSERT INTO learning.project_submissions (enrolment_id, project_id, number, status, marked_by, marked_at) VALUES (e, t.id(73), 1, 'accepted', t.id(5), now());
  PERFORM t.as_user(t.id(5)); PERFORM api.recommend(e, t.id(5), 'good'); PERFORM api.recommend(e, t.id(5), 'good');
  ASSERT (SELECT completed_at FROM learning.enrolments WHERE learning.enrolments.id = e) IS NOT NULL AND (SELECT count(*) FROM integration.outbox WHERE type = 'course.completed') = 1, 'the recommendation completes the course once';
  PERFORM t.as_user(t.id(6));
  ASSERT t.fails(format('SELECT api.issue_certificate(%L, %L, ''k'', ''\x01'')', c, t.id(6)), '%awaiting_fee%'), 'the fee comes first';
  PERFORM t.as_user(t.id(4)); o2 := api.place_order(t.id(4), api.make_quote(t.id(4), t.id(91))); PERFORM api.confirm_payment(o2, 'pay_3', 59000);
  ASSERT (SELECT count(*) FROM api.verify_certificate((SELECT public_id FROM certification.certificates))) = 0, 'an unissued certificate cannot be verified';
  PERFORM t.as_user(t.id(6)); id := api.issue_certificate(c, t.id(6), 'k', '\x01');
  ASSERT api.issue_certificate(c, t.id(6), 'k2', '\x02') = id AND api.select_certificate(e, t.id(6)) = c, 'the same certificate again';
  ASSERT (SELECT count(*) FROM integration.outbox WHERE type = 'certificate.issued') = 1, 'one PDF';
  SELECT * INTO r FROM api.verify_certificate(lower(id)); ASSERT r.status = 'valid' AND r.holder_name = 'Ravi' AND r.course = 'Gmail', 'anyone can verify it';

  ASSERT (SELECT child FROM api.find_guardian('\x01')) = 'Ravi' AND NOT EXISTS (SELECT 1 FROM api.find_guardian('\x02')), 'the guardian link opens one request';
  PERFORM t.as_user(t.id(4)); rq := api.ask_refund(t.id(4), o, 'changed my mind');
  ASSERT (SELECT facts -> 'courses' -> 0 ->> 'certificate' FROM commerce.refund_requests) = 'true', 'staff see that a certificate exists';
  ASSERT t.fails(format('SELECT api.decide_refund(%L, %L, NULL, ''no'')', rq, t.id(4)), '%refunds.decide%'), 'students cannot decide';
  PERFORM t.as_user(t.id(7));
  ASSERT t.fails(format('SELECT api.decide_refund(%L, %L, 118001, ''ok'')', rq, t.id(7)), '%more than%') AND t.fails(format('SELECT api.decide_refund(%L, %L, NULL, NULL)', rq, t.id(7)), '%check%'), 'not more than paid, and never without a reason';
  PERFORM api.decide_refund(rq, t.id(7), 118000, 'within the rules'); PERFORM api.finish_refund(rq, 'rf_1'); PERFORM api.finish_refund(rq, 'rf_1');
  ASSERT (SELECT status FROM commerce.orders WHERE commerce.orders.id = o) = 'refunded' AND (SELECT status FROM learning.enrolments WHERE learning.enrolments.id = e) = 'ended', 'a full refund ends access';
  ASSERT t.fails(format('SELECT api.revoke_certificate(%L, %L, NULL)', c, t.id(7)), '%reason%'), 'revoking needs a reason';
  PERFORM api.revoke_certificate(c, t.id(7), 'Course was refunded');
  SELECT * INTO r FROM api.verify_certificate(id); ASSERT r.status = 'revoked' AND r.holder_name IS NULL, 'the public page says revoked';
  ASSERT t.fails('UPDATE commerce.refund_policies SET is_active = true', '%check%'), 'open refund rules cannot be switched on';
  ASSERT api.decide_guardian(g, 'withdrawn', NULL, NULL) = 'needs_guardian', 'withdrawing consent pauses the account';
  ASSERT (SELECT max(n) FROM (SELECT count(*) n FROM identity.role_permissions WHERE permission_code = 'certificates.override' AND role_code NOT IN ('operations_head', 'super_admin')) x) = 0, 'only two roles may waive requirements';
END $$;

-- an exception, publishing in two languages, and the launch email
DO $$ DECLARE c uuid; e uuid; v uuid := t.id(21); BEGIN
  INSERT INTO learning.enrolments (user_id, course_id, version_id) VALUES (t.id(3), t.id(11), t.id(20)) RETURNING id INTO e;
  PERFORM t.as_user(t.id(7)); c := api.select_certificate(e, t.id(7));
  ASSERT t.fails(format('SELECT api.allow_exception(%L, ''project'', ''ok'', %L)', c, t.id(7)), '%check%'), 'a waiver needs a real reason';
  PERFORM api.allow_exception(c, 'project', 'Equivalent work was seen', t.id(7));
  ASSERT NOT 'project' = ANY (api.certificate_missing(c)) AND 'assessment' = ANY (api.certificate_missing(c)), 'a waiver covers one requirement';
  ASSERT t.fails('DELETE FROM certification.exceptions', '%append-only%'), 'waivers stay on record';

  INSERT INTO catalog.course_versions (id, course_id, version, highlight, promo, description, difficulty, outcomes, created_by) VALUES (v, t.id(12), 1, 'h', 'p', 'd', 'B', '{o}', t.id(5));
  INSERT INTO catalog.lessons (id, version_id, number, title, summary) VALUES (t.id(75), v, 1, 'One', 's');
  PERFORM t.as_user(t.id(5)); ASSERT t.fails(format('SELECT api.submit_version(%L, %L)', v, t.id(5)), '%Hindi%3%'), 'English alone is not enough';
  INSERT INTO catalog.translations VALUES ('course_version', v, 'description', 'hi-IN', 'x'), ('lesson', t.id(75), 'title', 'hi-IN', 'x'), ('lesson', t.id(75), 'summary', 'hi-IN', 'x');
  PERFORM api.submit_version(v, t.id(5));
  ASSERT t.fails(format('SELECT api.review_version(%L, %L, true, NULL)', v, t.id(5)), '%content.publish%'), 'a trainer cannot publish';
  PERFORM t.as_user(t.id(8)); ASSERT t.fails(format('SELECT api.review_version(%L, %L, false, NULL)', v, t.id(8)), '%check%'), 'returning needs comments';
  PERFORM api.review_version(v, t.id(8), false, 'Shorter, please');
  ASSERT (SELECT current_version_id FROM catalog.courses WHERE id = t.id(12)) IS NULL, 'nothing is live until approved';
  PERFORM t.as_user(t.id(5)); PERFORM api.submit_version(v, t.id(5)); PERFORM t.as_user(t.id(8)); PERFORM api.review_version(v, t.id(8), true, NULL);
  INSERT INTO crm.course_interest (course_id, email_enc, email_hash, notice_id) VALUES (t.id(12), '\x01', '\xe9', t.id(34));
  ASSERT api.open_course(t.id(12), t.id(8)), 'opened';
  ASSERT NOT api.open_course(t.id(12), t.id(8)), 'not for the first time';
  ASSERT (SELECT count(*) FROM integration.outbox WHERE type = 'course.opened') = 1, 'a course is announced once';
  PERFORM api.stop_interest(t.id(12), '\xe9'); ASSERT (SELECT unsubscribed_at FROM crm.course_interest) IS NOT NULL, 'unsubscribed';
  ASSERT (SELECT count(*) FROM crm.leads WHERE guest_phone_hash = '\xe9') = 0, 'interest is not a lead';
  PERFORM t.as_user(t.id(3)); ASSERT api.enrol_free(t.id(3), t.id(12)) = api.enrol_free(t.id(3), t.id(12)), 'a free course needs no payment';
END $$;

-- the public application only sees its own learner
GRANT USAGE ON SCHEMA t TO academy_app; GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA t TO academy_app;
SELECT t.be(t.id(42));
SET LOCAL ROLE academy_app;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM learning.points) = 0 AND (SELECT count(*) FROM privacy.consents) = 0 AND (SELECT count(*) FROM learning.learners) = 1, 'other learners are invisible';
  ASSERT t.fails(format('INSERT INTO learning.points (learner_id, run_id, reason, points) SELECT %L, uuidv7(), ''level'', 99', t.id(40)), '%row-level security%'), 'and cannot be written to';
  ASSERT t.fails('SELECT * FROM crm.leads', '%permission denied%') AND (SELECT count(*) FROM learning.enrolments) + (SELECT count(*) FROM commerce.orders) + (SELECT count(*) FROM commerce.receipts) + (SELECT count(*) FROM certification.certificates) = 0 AND t.fails(format('SELECT api.make_quote(%L, %L)', t.id(4), t.id(90)), '%not your account%') AND t.fails('SELECT api.count_lead(NULL)', '%permission denied%') AND t.fails('INSERT INTO learning.enrolments DEFAULT VALUES', '%permission denied%') AND t.fails('SELECT * FROM crm.call_requests', '%permission denied%') AND t.fails('SELECT * FROM identity.staff', '%permission denied%'), 'nor can the CRM';
  PERFORM t.play(t.id(42), 1);
  ASSERT (SELECT highest_level FROM learning.course_progress) = 1, 'a visitor can play with these limited rights';
END $$;
RESET ROLE;

DO $$ BEGIN
  INSERT INTO crm.leads (id, user_id) VALUES (t.id(50), t.id(3)); PERFORM api.erase_user(t.id(4));
  ASSERT (SELECT count(*) FROM commerce.receipts) = 2 AND (SELECT holder_name FROM api.verify_certificate((SELECT public_id FROM certification.certificates WHERE issued_at IS NOT NULL))) IS NULL, 'receipts stay, the name on the certificate page goes';
  INSERT INTO crm.lead_events (lead_id, kind) VALUES (t.id(50), 'created');
  PERFORM api.erase_user(t.id(3)); PERFORM api.erase_user(t.id(3));
  ASSERT (SELECT count(*) FROM identity.user_contacts WHERE user_id = t.id(3)) + (SELECT count(*) FROM crm.leads) + (SELECT count(*) FROM crm.call_requests) = 0, 'erasing also removes the lead and calls booked without a profile';
  ASSERT (SELECT user_id FROM learning.learners WHERE id = t.id(40)) IS NULL AND (SELECT count(*) FROM learning.points WHERE learner_id = t.id(40)) > 0, 'statistics stay, pointing to nobody';
  ASSERT (SELECT count(*) FROM integration.outbox WHERE type = 'user.erased') = 2, 'connectors are told once for each person';
  PERFORM ops.add_partitions('2027-02-10'); PERFORM ops.add_partitions('2027-02-20');
  INSERT INTO learning.attempts (run_id, learner_id, exercise_id, answer, is_correct, try_number, answered_at) VALUES (t.id(1), t.id(1), t.id(1), '1', true, 1, '2027-02-15');
  ASSERT (SELECT count(*) FROM learning.attempts_202702) = 1, 'answers land in their month';
END $$;
SELECT 'all rules hold' AS result;
ROLLBACK;
