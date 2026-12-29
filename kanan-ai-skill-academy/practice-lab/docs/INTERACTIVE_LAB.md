# Interactive lab

Students work in a spreadsheet inside the lab page. It is checked automatically and gives hints. No Submit button, n8n or operator is needed.

    Student page  --mouse/keys-->  Node server  -->  headless Chrome (one isolated context per student)
                  <--pictures----               <--  sheet contents: graded, saved, tracked

## Run it

Double-click **Start Academy Lab.cmd** (stop with **Stop Academy Lab.cmd**). It runs the lab and the records tool in the background; logs are in the logs folder. For development:

    npm run demo                         # http://127.0.0.1:5173, needs Google Chrome installed
    node scripts/interactive-smoke.mjs   # full student walkthrough, with the demo running

Only one tab can use a student's sheet at a time. `DEMO_API_PORT` and `DEMO_WEB_PORT` start a second copy.
`scripts/ui-smoke.cjs` tested the old form-based sample and no longer applies.

## Settings (.env)

| Name | Default | Meaning |
|---|---|---|
| SHEET_BROWSER_CHANNEL | chrome | or msedge |
| SHEET_BROWSER_PATH | none | path to a specific Chromium |
| SHEET_MAX_SESSIONS | 3 | sheets open at once |

## How it works

- **Sheet** (web/sheet): Univer, open source (Apache-2.0), plus our own menu bar and chart editor. It is a simulation, not Google Sheets.
- **Host** (api/sheet-host.mjs): streams the page and forwards allowed input. The page can load only its own files.
- **Checking** (api/coach.mjs, api/sheets-validator.mjs): the original rubric runs after every change. A correct answer is recorded at once. A wrong one is recorded if it stays for 1.5 seconds (formulas) or 6 seconds (chart and formatting). A pass is never taken away.
- **Hints** (api/hints.mjs): the message names the actual mistake. Up to three hints per task appear after wrong attempts, after 45, 90 and 150 seconds without progress, or on request.
- **Practice data** in A1:B5 is restored if changed, so nobody has to review it.
- **Tracking**, only with consent: edits (type and cell, not contents), hints, results, connections and active time.
- **Google Sheets mode** is checked the same way, by reading the student's file about every 5 seconds (api/automation.mjs).

## Activities and analytics

- Instructors use **Create activities** to publish practice data and tasks: formula, typed answer, chart or conditional formatting. Rules and answers stay on the server. Published activities cannot be edited, only hidden.
- Every task and attempt in **Activity analytics** opens that task. An ended session is reopened with its saved sheet and results; any other open session is saved and closed first.
- Google Sheets: see GOOGLE_SHEETS_SETUP.md.

## Email practice

- **Email essentials** is a practice mailbox (web/mail, api/mail.mjs) with six tasks. The practice mailbox is a simulation, and nothing is really sent. The same tasks can also be done in a real Gmail test account: see GMAIL_SETUP.md.
- node scripts/mail-smoke.mjs runs it like a student.
- Tracking: see TRACKING.md. Demo work is saved in .demo-data; delete that folder to start over.

## Limits

- No live internet deployment has been tested. Use HTTPS and a Linux server sized for the class.
- Google Sheets mode has only been tested with simulated Google responses.
- Grades stop at a local placeholder until an LMS grade API is connected.
