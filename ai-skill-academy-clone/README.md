# AI Skill Academy (clone)

A working copy of the AI Skill Academy website, as it was on 23 December 2026 at 19:05 IST.

## Run it

Needs Node.js 22.22 or newer.

```sh
npm install
npm run dev        # http://localhost:5174
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run build` | Checks types and builds to `dist/` |
| `npm run preview` | Serves the build |

When hosting `dist/`, send unknown addresses to `index.html`, so that links such as `/courses/canva` work.

## Where things are

| Folder | Contents |
|---|---|
| `docs/REQUIREMENTS.md` | Requirements for every page, control and transition |
| `src/copy.ts` | Most website text |
| `src/features/catalogue/courses.ts` | The 24 courses |
| `src/features/home/transition/` | The pencil scroll effect |
| `src/features/home/use-carousel.ts` | The course carousel |
| `src/features/onboarding/` | Tool choice and the six activities |
| `src/styles/` | Design tokens and animations |
| `public/assets/brands/` | Product logos |

## How it differs from the original source

- `src/styles/` was rebuilt from the original's compiled CSS. The rules match, but the file layout and comments are new.
- `src/features/demo/use-demo.ts` holds one type that the original never sends to the browser.
- Project settings (`package.json`, `vite.config.ts`, `tsconfig.json`) are new. The original's tests and unused files are not included.

Product names and logos are trademarks of their owners.
