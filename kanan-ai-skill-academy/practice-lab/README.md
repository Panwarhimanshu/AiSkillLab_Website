# AI Skill Academy — Google Sheets functional lab prototype

**Version 1.0 | 28 December 2026**

Built from the Academy Functional Prototype Implementation Guide and Google Sheets Prototype Starter Kit. The five original assessment rubrics and private PostgreSQL migration are preserved. A second additive migration records successful spreadsheet seeding.


> **Update:** the lab now has a built-in spreadsheet with automatic checking and hints. See docs/INTERACTIVE_LAB.md. It replaces the sample form, the Submit step and the need for n8n described below.

## 1. What you received

A source repository, not a hosted service: React/Vite student portal; Node.js/Express REST API; Supabase Auth and PostgreSQL; encrypted Google OAuth/PKCE and real Sheets API adapter; durable assessment jobs and grade outbox; three importable n8n workflows; noVNC remote viewer and authenticated WebSocket relay; isolated Chromium VM launcher; local sample harness and tests. No credentials or real student records are included.

| Mode | Authentication | Database and evidence | Worker | Workspace |
|---|---|---|---|---|
| npm run demo | Fixed local test identity | Real embedded PGlite PostgreSQL; synthetic Sheets evidence | Local Node worker | Clearly labeled sample controls, not Google |
| npm run dev | Real Supabase Auth | Supabase/PostgreSQL + official Sheets API | n8n workflows | Original Google Sheets or approved remote display |

The local sample binds to loopback only and is disposable. The real API entrypoint never imports the fixture provider or mounts its edit route. LMS grade acknowledgement is a mock pending your actual integration contract. This is a single-slot pilot, not a production-grade remote browser service.

## 2. Quick start — try without credentials

Install Node.js 22 LTS or 24 and npm. In the extracted repository run:

    npm ci
    npm test
    npm run demo

Open **http://127.0.0.1:5173/** when Vite is ready. Click Start practical lab, enter and save a sample formula, submit its corresponding task and observe its result. Try hardcoding 125000 first; it should fail. Then try:

- E2: =SUM(B2:B5), expected 125000.
- E3: =AVERAGE(B2:B5), expected 31250.
- E4: =MAX(B2:B5), expected 50000.
- Choose Bar chart.
- Apply greater-than 30000 with background fill.

Observe the Activity analytics tab. Stop with Ctrl-C before starting the live API. Sample data is in-memory and lost on shutdown. Google, Supabase Auth and n8n are not contacted in sample mode.

## 3. Live topology

    Student -> React -> Node API -> Supabase/PostgreSQL
                    -> Supabase Auth
    Node API -> Google OAuth + official Google Sheets API
    n8n -> Node service API -> durable jobs/results
    React -> noVNC -> Node WebSocket gateway -> SSH tunnel
          -> private VM Chromium -> original Google Sheets website

Node is authoritative for identity, entitlement, ownership, state and scores. n8n never receives Google refresh tokens, raw spreadsheet content, DB passwords or browser input. The display relay transfers opaque VNC data without recording it.

## 4. Set up Supabase/PostgreSQL (disposable local project)

On Windows, use WSL2 Ubuntu or Linux for the complete stack. Install Docker-compatible runtime, Node, Supabase CLI and psql. Do not run migrations against the production Academy database without a reviewed integration plan. These migrations add academy_lab_poc, preserving academy SRS tables.

    npm ci
    npx --yes supabase init
    npx --yes supabase start
    npx --yes supabase migration up --local
    npx --yes supabase status

Supabase init generates config.toml in the existing supabase directory. Use the local API URL, publishable/anon key, DB URL and Studio URL returned by status. Defaults typically are 54321 (API), 54322 (Postgres) and 54323 (Studio). Check actual outputs.

Use the local DB owner URL to create the restricted runtime login; this prompts for a password:

    psql 'postgresql://postgres:postgres@127.0.0.1:54322/postgres' -f scripts/create-runtime-role.sql

Choose a strong password for academy_lab_api. Percent-encode special characters in its connection URL. Node uses that role, not the database owner. Do not expose academy_lab_poc through PostgREST or grant it to browser roles.

In local Supabase Studio, Authentication > Users, create/confirm two approved adult test users with email/password. Record UUIDs. No passwords in source code. Obtain institutional/provider approval and notice acknowledgement; optional telemetry must be separately confirmed.

## 5. Register real Google OAuth

In Google Cloud Console for approved test project:
1. Enable Google Sheets API.
2. Configure Google Auth Platform consent, audience/testing and authorized test users.
3. Create OAuth Client, type Web application.
4. Register the exact Authorized redirect URI:

    http://127.0.0.1:4000/v1/oauth/google/callback

If the selected local host is rejected use supported localhost or an approved HTTPS development hostname consistently in all settings. Do not mix localhost with 127.0.0.1. No wildcards. Follow Google's actual compliance/review requirements. This requests only https://www.googleapis.com/auth/drive.file (file-specific access), offline consent, PKCE and browser-bound state. Test refresh tokens may expire. Browser sign-in is separate from API authorization; use the same approved Google account normally, never inject tokens or cookies.

## 6. Configuration and approved users

Copy .env.example to .env. Enter actual local Supabase public key, restricted DB URL, Google OAuth client ID and secret. Generate three different random values, one per command:

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

Set TOKEN_KEY_HEX, N8N_INTERNAL_KEY and OPERATOR_KEY. Only VITE_ values are intended for the browser. VITE_SUPABASE_ANON_KEY must be public/publishable/anon, never service-role. Never share secrets in chat or Git. Keep encryption key stable; rotate only with migration.

In a temporary admin shell:

    export ADMIN_DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    npm run admin -- entitle <USER_UUID> --adult-consent-confirmed
    # Only if optional telemetry was separately approved:
    npm run admin -- entitle <USER_UUID> --adult-consent-confirmed --monitoring-opt-in
    unset ADMIN_DATABASE_URL

Use actual adult test consent, not just a command. Revoke entitlement using npm run admin -- revoke <USER_UUID> in a temporary admin shell. Do not use real students before appropriate approvals.

## 7. Start the real API and React application

Leave REMOTE_MODE_APPROVED=false initially.

    npm run dev

Open http://127.0.0.1:5173 and sign in with the approved Supabase account. Click Connect Google and complete real OAuth. Return to LMS, select Original website and start. Node creates a private spreadsheet using the official API, persists its assignment, seeds the data and returns the original Sheets URL. Open in the same approved Google account and complete tasks. Submit each task; validation waits for n8n.

Uncertain provider creation enters review rather than blindly creating duplicates. Operator investigates and reconciles official-mode resource if appropriate:

    npm run admin -- list
    npm run admin -- reconcile <SESSION_ID> --confirm-provider-reconciled

This is an operator attestation, not a provider cleanup automation. Do not delete student-owned files without approved retention/ownership instructions.

## 8. Run the genuine n8n workflows

The JSON targets Schedule Trigger 1.2, HTTP Request 4.2, IF 2.2. Use a compatible pinned n8n 2.x version (example release available in npm registry, confirm its requirements):

    export N8N_LISTEN_ADDRESS=127.0.0.1
    export N8N_HOST=127.0.0.1
    export N8N_PORT=5678
    export N8N_PROTOCOL=http
    export N8N_SECURE_COOKIE=false
    export N8N_ENCRYPTION_KEY='<a NEW separate secret>'
    npx --yes n8n@2.50.20 start

N8N_SECURE_COOKIE=false is for local loopback HTTP only. For nonlocal deployment use TLS and secure cookies. Open http://127.0.0.1:5678 and create the owner account.

1. Create Header Auth credential named Academy internal API header with name x-internal-key and value N8N_INTERNAL_KEY from private .env. Do not use OPERATOR_KEY or Google tokens.
2. Import all three JSON files from workflows/ using Import from File.
3. Open each HTTP Request node, select the header credential and confirm fixed API origin. Change every URL, including the run expression, if your private origin differs.
4. Submit one task, execute W02 manually. Claim returns job_id and lease_token; IF skips validation if no job. Run sends only lease_token; Node reads official evidence and scores.
5. Execute W03: pending results receive mock_ack. This is not a live external LMS grade push.
6. Execute W05: expires sessions/tickets; remote slot remains reserved pending actual cleanup.
7. Publish/activate all three. W02 polls every 5 seconds, W03 every 15, W05 every 30. Execution saving is disabled in supplied settings; verify on your n8n version.

Optional: npm run worker:dev calls the same service endpoints before configuring n8n. It is not n8n. Stop it before activating actual n8n workflows.

## 9. Actual remote browser integration (approved single VM)

Prove real OAuth, Sheets API and n8n first. Remote VM provisioning is manual in this pilot. The browser is an actual graphical Chromium process on virtual display Xvfb; the LMS embeds only the authorized remote display, never a copied editor or reverse-proxied Google page.

- Dedicated disposable Debian/Ubuntu VM, non-root lab account, no other shell users, restricted operator SSH. Allow only approved Google app, identity and dependency domains through a tested network policy. Deny private networks, cloud metadata, Academy database, n8n and secrets. Apply managed Chromium allowlist and download/clipboard restrictions. Launcher alone does not enforce network isolation.
- Install supported Chromium and virtual display packages. On Debian: sudo apt install chromium xvfb openbox x11vnc websockify. Keep Chromium sandbox enabled. No exposed DevTools, VNC or browser infrastructure; no credential injection or sign-in bypass.
- Copy infra/start-lab-vm.sh to the VM, chmod 700. It starts fresh temporary profile, private display, VNC/websockify bound to loopback. Passwordless VNC is ONLY for the dedicated, single-user private-tunnel setup; do not expose or use it on a shared VM.
- On the Node host verify SSH host fingerprint and open authenticated tunnel:

    ssh -N -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 -L 127.0.0.1:6901:127.0.0.1:6080 labuser@<approved-VM-host>

- Set REMOTE_MODE_APPROVED=true after all provider, institutional and VM controls are approved. Restart API.
- Learner chooses Remote browser and starts lab. Server creates and seeds the assigned file and reserves slot in provisioning. Operator lists open resources:

    npm run admin -- list
    # On VM, use the assigned ID and numeric sheet gid from that reserved session:
    ./start-lab-vm.sh '<assigned-spreadsheet-id>' '<assigned-sheet-gid>'
    # On Node host after correct VM and private tunnel are verified:
    npm run admin -- ready <SESSION_ID> lab-vm-001 --confirm-isolated-worker

Readiness checks reachable loopback tunnel, seeded assignment, reserved state and entitlement; operator attests the correct fresh isolated VM. Learner clicks Connect viewer. Node gateway consumes one-use 30-second hashed viewer ticket and checks exact frontend Origin. noVNC relays binary RFB through SSH. Student uses original Google Sheets controls; if prompted, sign in normally with approved account. No passwords or screen frames are recorded. If Google blocks or disallows remote access, fall back to official launch; don't bypass controls.

End session terminates viewer and sets ending, and timeout/revocation disables relay. It does not destroy VM automatically. Operator terminates launcher, closes tunnel, confirms worker destruction/reimage, then releases slot:

    npm run admin -- cleanup <SESSION_ID> --confirm-worker-destroyed

Do not attest cleanup until done. Ending does not delete the student's spreadsheet. The allowed activities are the LMS rubric, not a claim that Google features are locked.

## 10. Assessment, activity tracking and release gates

See docs/API.md. Eleven private tables mirror starter kit; second migration adds seeded_at. Node checks owned assignment, accepts task ID + UUID idempotency key, never browser-provided grade/resource. Pending jobs use 90-second leases, up to 3 runs, transactional result/outbox. Formula+value, chart type/domain/series, formatting range/threshold/background and unchanged source evidence checked. A student can edit before evidence read: this is an assessment-time read, NOT sealed submission snapshot. Chart rubric needs live metadata verification. Telemetry optional: task focus, hint, submission, visible-tab heartbeat and connection events. No raw input, password, screen or unrelated activity. Time is an estimate, not precise Sheets control-level time.

Run:

    npm test
    npm run build
    bash -n infra/start-lab-vm.sh

Check docs/VERIFICATION.md for actual test status. Required real acceptance:
- Supabase Auth and restricted runtime role on real local stack, second account cannot read another session.
- Google consent succeeds, file created once, source seeded, correct answers for all five tasks, hardcode fails, auth revocation safely unavailable, real chart metadata confirmed.
- Actual n8n import and credentials; scheduled executions and dedupe; clearly labeled grade mock.
- Approved VM network/sandbox, real Google UI streaming; wrong origin/other account denied; ticket expires; end/expiry closes viewer; destroy worker before reuse.

Production work: HTTPS/WSS with redacted ticket-query logs, private internal routes, role and policy review, truly isolated browser broker and automation, durable provider reconciliation, evidence versioning, institutional permission, retention/purge/backup controls, actual LMS grade contract, load and penetration testing. No production data changes have been made.

## 11. Repository map

    api/                  Express, OAuth, PG, lab services, WS relay, starter grader
    web/src/              React student LMS, noVNC and sample view
    supabase/migrations/  Starter private schema + seed-state migration
    workflows/            n8n JSON (W02, W03, W05)
    infra/                Dedicated VM launcher
    scripts/              Local sample, admin CLI and dev worker
    tests/                Unit and embedded PostgreSQL/HTTP/relay tests
    docs/                 API and verification
    .env.example          Local configuration names; no secrets
    package-lock.json     Resolved dependencies

## Official references

- Supabase local CLI: https://supabase.com/docs/guides/local-development
- Supabase Auth getUser: https://supabase.com/docs/reference/javascript/auth-getuser
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Google OAuth: https://developers.google.com/identity/protocols/oauth2/web-server
- Sheets scopes: https://developers.google.com/workspace/sheets/api/scopes
- Sheets API create: https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/create
- Sheets API read: https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/get
- n8n: https://docs.n8n.io/
- noVNC: https://novnc.com/noVNC/docs/API.html
- Google API services user data policy: https://developers.google.com/terms/api-services-user-data-policy

## Verification quick summary
30 automated test results passed, 0 failed. React build and Chromium sample flow passed (one intentionally incorrect attempt plus five correct activities, analytics 5/5). The live Google OAuth/account, actual Supabase instance, n8n runtime and real remote Chromium desktop remain external acceptance gates. See docs/VERIFICATION.md for exact scope and evidence.
