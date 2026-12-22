# AI Skill Lab: frontend

A React + TypeScript + Vite port of the static prototype in `../../site/`. The look and behaviour are the same.

```sh
npm install
npm run dev        # local dev server
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/
```

## Layout

| Path | What it holds |
| --- | --- |
| `src/content.ts` | Workshop data and site copy (generated from `site/content.js`). Keep each workshop `id` stable: bookmarks and progress are keyed by it. |
| `src/styles.css` | The prototype stylesheet, unchanged apart from the font path. |
| `src/lib/` | Course ordering and codes, plus icons, tool logos and covers (ported verbatim). |
| `src/store.ts` | Zustand stores. Demo tier, bookmarks, step progress and Premium notes use the prototype's localStorage keys. |
| `src/components/` | Layout (header, footer, toast), shared building blocks and the print-only syllabus. |
| `src/pages/` | One component per route. |

## Routes

These are hash routes, matching the prototype: `#/home`, `#/workshops[/digital|ai|return]`, `#/search`, `#/workshop/:index/:from`, `#/tracks`, `#/syllabus-view`, `#/learning`, `#/plans`, `#/login`, `#/premium`, `#/account`, `#/about`. Older links like `#workshops` are upgraded to `#/workshops` automatically.

Account access and Premium are simulated on the device. There is no backend yet.
