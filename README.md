# AI Skill Lab 2.0 — practice-first prototype

Open `index.html` (or `Homepage.html`) in a modern browser. The font, data, styles, scripts and marks are embedded in this standalone file. There are no required build dependencies. External learning-tool links need internet.

## Student journey
1. Answer the three interactive AI quick-challenge questions at the top of Home; receive instant feedback and a score without an account.
2. Click a course logo from the 22-course grid. Guests can browse the full catalog, view course information and try the first project step. The catalog supports search, duration, track filters and sorting.
3. Create a **free demo account** to unlock the full core workshop instructions, bookmarks and My learning progress. The guest step remains checked when you activate the demo account.
4. Open Plans and choose **Preview Premium**. This activates an illustrative premium state with an extra practice challenge for each of the 22 workshops, notes, completion checkboxes and a dashboard tally. Return to guest mode via My account.
5. Learning tracks and the printable syllabus preserve the existing curriculum.

## Scope and production requirements
- This is a static UI/UX prototype, not an LMS backend. Account modes, progress, bookmarks and notes are stored locally in the browser when available. There is no real authentication, payment, central storage, cross-device sync or certificate issuance. No personal details are requested.
- Premium pricing is intentionally unannounced. The three access tiers and the extra practice prompts are proposed for review, not confirmed commercial terms.
- All 22 courses have identifying visual marks. The existing selected Simple Icons paths are retained; additional tool logos are simplified illustrative marks, and generic skills use custom emblems. For production, confirm brand usage and replace simplified marks with approved official assets as appropriate.
- External tools may require their own account, independently of AI Skill Lab.

## Edit and build
- `Editor.html`: use the existing content editor, including editable headlines, call to action, courses, tracks, colors and an optional custom banner. Export standalone HTML when ready.
- `site/index.html`, `site/styles.css`, `site/app.js`: website source. `site/content.js`: editable workshop data. Stable IDs preserve browser progress and custom mark mapping.
- `site/assets`: retained local artwork, DM Sans font, license and favicon.
- `source`: editor source. Run `node build.js` with Node.js 18+ to regenerate `Homepage.html`, `index.html`, and `Editor.html`.
- `Syllabus.pdf`: original syllabus, unchanged because the core 22 workshops remain intact. The former preview screenshots were removed because they depict the older design.

Deploy the complete `site/` directory to a static web host, or use standalone `index.html`. The prototype itself is not published.
