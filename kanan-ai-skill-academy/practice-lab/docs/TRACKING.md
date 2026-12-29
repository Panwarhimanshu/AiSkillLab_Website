# Activity tracking

What a student does is recorded only when tracking consent is on for their account.

| Where | What it shows |
|---|---|
| Activity analytics, "What you did" | Each action in plain words, newest first |
| SQL LRS, http://127.0.0.1:8090 | All records, for instructors: browse and filter |

Recorded: cells edited and whether a formula or value was typed or the cell cleared, formatting, charts, menus and toolbar buttons, shortcuts, cells selected, numbers of clicks and key presses, mail actions, hints, attempts, completed tasks and active time.
Not recorded: what was typed, which keys, cell contents, email text, passwords or screen images. Students appear as an ID.

## Charts

In Activity analytics. Choose any mark to filter the "What you did" list; from there you can go to the task.

| Chart | Shows |
|---|---|
| Timeline | Every action in order, in four rows |
| Attempts by task | Correct and incorrect attempts, and hints, in sequence |
| Kinds of edits | Share of formulas, values, clearing, formatting and charts |
| Cells edited | A map of the sheet; darker cells were edited more |
| Menus, toolbar and shortcuts | How often each was used |
| Clicks and key presses | Counts over time |

## Google Sheets

| | Without the extension | With the extension |
|---|---|---|
| Edits, formatting, charts | Yes, compared every 5 seconds | Yes |
| Menus, toolbar, shortcuts, clicks, key counts | No | Yes |

Install the extension once in Chrome or Edge:

1. Open chrome://extensions and turn on Developer mode.
2. Choose Load unpacked and select the `extension` folder.
3. Refresh the lab page. Connections should say it is on.

It works only in files the lab created, during an active session, with tracking consent, and shows a notice in the sheet while recording. It relies on Google's page layout, so a Google redesign could stop menu names from being recorded.

## SQL LRS

Free and open source (Apache-2.0), https://github.com/yetanalytics/lrsql. It stores learning records in the xAPI standard.

    npm run tracking:setup   # once: download, verify, create keys in .env
    npm run tracking         # start it alone (Start Academy Lab.cmd does this too); uses about 300 MB of memory

Sign in with `LRS_ADMIN_USER` and `LRS_ADMIN_PASSWORD` from `.env`. If it is not running, the lab keeps the records and sends them later.
Version 0.9.11 is used because newer releases have no Windows download. It listens only on this computer; update it before any wider use.
