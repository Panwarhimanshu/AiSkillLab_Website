# Kanan AI Skill Academy

## Run the website
Needs Node 22.13 or newer. No packages to install.

    cd website
    node apps/backend/server.mjs          # http://localhost:4321
    node apps/backend/server.mjs --list   # saved "Talk to Expert" requests

On Windows you can double-click `website/start-academy.cmd`.

## Folders
| Folder | Contents |
|---|---|
| `website/` | The finished page (`index.html`), the server and brand assets |
| `build/` | Source parts for the page. Edit `parts/`, then run `python build/build.py` |
| `tests/` | Browser tests. Need Python, `pip install playwright pillow`, and Google Chrome |
| `history/` | One-off scripts used along the way. They contain local paths and are not expected to run |

`build/index.base.html` is the earlier version of the page that `patch.py` applies the parts to.

## Tests
`t_flow.py` submits form data, so run it against a throwaway server on port 4398:

    ACADEMY_DB=/tmp/test.db PORT=4398 node website/apps/backend/server.mjs
    python tests/t_flow.py

`t_live.py`, `t_search.py`, `t_one.py`, `t_fly.py`, `t_centre.py`, `t_play.py` and `t_mobile.py`
use the site on port 4321.

## Not finished
Sign In, Enroll, Notify me and the contact forms are simulated. Only "Talk to Expert" saves data.
