# Verification record — 28 December 2026

The application was built and executed locally with Node v24.24.0 and locked npm dependencies. The following checks actually ran:

| Check | Result | Scope |
|---|---|---|
| npm install and Vite production build | PASS | React, Supabase client, noVNC import and bundles compile |
| npm test | 30 passed, 0 failed | Includes 16 preserved rubric tests, embedded PostgreSQL migration and restricted role tests, real local HTTP API, two fake test identities, mock Google provider, queue/lease/retry, analytics, remote gateway binary relay, encryption and static n8n artifacts |
| PostgreSQL migration execution | PASS | Both migrations applied inside PGlite (real embedded PostgreSQL), private role permissions verified; not a live Supabase Docker/Cloud deployment |
| Chromium end-to-end sample | PASS | Launched actual Vite + Node API + PGlite; hardcoded answer failed; all five assignments passed; analytics 5/5; no JS page errors |
| Mobile Chromium page width | PASS | 390px viewport, no horizontal document overflow |
| Remote gateway | PASS with fake RFB upstream | Actual WS binary relay, owner isolation, wrong Origin, one-use ticket replay, second viewer, explicit end and cleanup; no real remote desktop exercised |
| VM launcher syntax | PASS | bash -n only; actual VM not provisioned |
| n8n JSON | PASS static | Three parsed artifacts, trigger/graph/HTTP/credential separation checks. Full n8n installation/runtime execution not verified (large dependency installation was not completed here). |
| Real Google OAuth/API | NOT RUN live | No registered OAuth client or authorized Google test account supplied. Real adapter request shape tested against mock fetch transport. |
| Real Supabase Auth / live PG | NOT RUN live | No supplied Supabase project or local Docker database; actual Supabase integration must be configured and acceptance-tested. |
| Real Google Sheets remote display | NOT RUN live | No approved remote VM, SSH tunnel or Google browser login. Manual operator steps required. |
| Production LMS synchronization | MOCK | An explicit local outbox acknowledgement, not connected to a real LMS grade service. |

The test-only local sample runs through actual Node routes and PostgreSQL state. Its Google evidence and fixed test identity are synthetic; its worker does not run n8n. Live API entrypoint never imports the fixture.

Optional reproduction of browser test after installing local Chromium:

    npm install --no-save playwright
    npx playwright install chromium
    node scripts/ui-smoke.cjs

Stop any server using ports 4000/5173 first. This test launches a fresh sample instance and terminates it afterward. Use Playwright's installed Chromium on your own machine. In this build environment the browser smoke scenario was run using a separately installed headless Chromium binary, not the actual remote VM.

The raw build/test logs are included in this docs directory. Live acceptance steps and security responsibilities are in README.md.
