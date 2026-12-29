# AI Skill Academy: website requirements

Requirements for every page, control, animation and transition, taken from the running site at
`https://cl74zmvh-5173.inc1.devtunnels.ms/`.

- **Snapshot:** 23 December 2026, 19:05 IST. The original was being edited during the analysis, so later changes are not covered.
- **Requirement IDs** (for example `CAR-03`) can be used in tickets and tests.
- **Units:** `1rem` = 16px. "Reduced motion" means the visitor's system asks for less animation.

## Contents

1. [Purpose and scope](#1-purpose-and-scope)
2. [Technology](#2-technology)
3. [Design foundations](#3-design-foundations)
4. [Pages and addresses](#4-pages-and-addresses)
5. [Site-wide parts](#5-site-wide-parts)
6. [Home page](#6-home-page)
7. [Catalogue and course preview](#7-catalogue-and-course-preview)
8. [Onboarding](#8-onboarding)
9. [Animation and transition reference](#9-animation-and-transition-reference)
10. [Accessibility](#10-accessibility)
11. [Data and state](#11-data-and-state)
12. [Not built in the original](#12-not-built-in-the-original)
13. [Observations and recommendations](#13-observations-and-recommendations)

---

## 1. Purpose and scope

A marketing site for beginner courses in AI and digital tools. Its main job is to get a visitor to try one short, free activity in a simulated tool, without an account.

| In scope | Out of scope (absent in the original) |
|---|---|
| Home, catalogue, course previews, guest onboarding with six activities, placeholder pages | Accounts, payments, enrolment, learning system, server, analytics |

## 2. Technology

| Area | Choice |
|---|---|
| UI | React 19, TypeScript, single-page app |
| Build | Vite 8 |
| Routing | React Router 8. Onboarding is loaded only when opened |
| Styling | Tailwind CSS 4 plus hand-written CSS for motion |
| Dialogs, menus, tabs, accordions | Radix UI |
| Icons | Lucide, inline SVG artwork, 18 brand logo files |
| Font | Dongle 300, 400 and 700, bundled with the site |
| Animation | CSS keyframes, `requestAnimationFrame`, Web Animations API. No animation library |

## 3. Design foundations

### Colour

| Token | Value | Use |
|---|---|---|
| `background` | `#ffffff` | Page |
| `foreground` | `#111827` | Headings, strong text |
| `body` / `body-strong` | `#475569` / `#334155` | Text |
| `muted-foreground` | `#526077` | Quiet text |
| `primary` / hover / edge | `#2563eb` / `#1d4ed8` / `#1a42ad` | Main buttons, links |
| `accent` / `tint` | `#eff5ff` / `#dbeafe` | Hover fills, journey section |
| `ivory` | `#faf9f5` | Featured courses, trust |
| `field-sky` / `mint` / `sand` | `#e4eeff` / `#dff3e7` / `#f3ead8` | Preview panels, final invitation |
| `navy` / `navy-soft` / `navy-line` | `#0c1a36` / `#a9b8d6` / `#26365a` | Footer |
| `success-text` / `success-soft` | `#166534` / `#f0fdf4` | Right answers |
| `amber-text` / `amber-soft` | `#92400e` / `#fffaeb` | Wrong answers |
| `border` / `input` | `#e5e7eb` / `#7c8798` | Lines, fields |

Each of the six tools also has its own six-colour palette, applied with `data-tool`. See [playground.css](../src/styles/playground.css).

### Type

Dongle draws small for its size, so font sizes are large and line heights are below 1.

| Role | Size | Line height |
|---|---|---|
| Display (hero) | `clamp(3.125rem, 15vw, 5.75rem)`; from 64rem `clamp(5.25rem, 8.5vw, 8.125rem)` | 0.64 |
| Section heading | `clamp(3.375rem, 7vw, 5.5rem)` | 0.68 |
| Body | 1.6875rem | 0.98 |
| Interface text (`text-ui`) | 1.5625rem | inherited |

### Breakpoints

| Name | From | What changes |
|---|---|---|
| `xs` | 22.5rem (360px) | Header "Get Started" appears |
| `sm` | 40rem (640px) | Buttons sit side by side; dialogs are centred instead of bottom sheets |
| `md` | 48rem (768px) | Two-column sections; footer lists replace accordions |
| `lg` | 64rem (1024px) | Hero icons float around the headline; layered scroll effect |
| `nav` | 75rem (1200px) | Full navigation replaces the menu button |

### Time and easing

| Token | Value |
|---|---|
| `--duration-press` | 140ms |
| `--duration-menu` | 200ms |
| `--duration-content` | 300ms |
| `--duration-entrance` | 500ms |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` |

## 4. Pages and addresses

| ID | Address | Requirement |
|---|---|---|
| PAGE-01 | `/` | Home page |
| PAGE-02 | `/courses` | All 24 courses, grouped into four categories |
| PAGE-03 | `/courses?category=<id>` | One category: `digital`, `workplace`, `ai` or `creative`. An unknown value shows all |
| PAGE-04 | `/courses/<course>` | The catalogue with that course's preview open on top. An unknown course shows "Page not found" |
| PAGE-05 | `/register?course=<course>` | Course handover page: "Enrolment isn't open yet", with links to the course and to a free activity. Without a valid course it is a placeholder |
| PAGE-06 | `/onboarding` | Choose one of six tools |
| PAGE-07 | `/onboarding?tool=<tool>` | That tool's activity. An unknown tool returns to the choice with an explanation |
| PAGE-08 | `/onboarding/<anything>` | Old address. Redirects to `/onboarding` |
| PAGE-09 | `/onboarding?course=<course>` | Old address. Redirects to `/register?course=<course>` |
| PAGE-10 | `/practice`, `/leaderboard`, `/resources/templates`, `/resources/prompts`, `/about`, `/contact`, `/login`, `/verify`, `/refund-policy`, `/help`, `/privacy`, `/terms` | Placeholder: heading, "This page isn't available yet" and a home button |
| PAGE-11 | Anything else | "Page not found" |

- **PAGE-12** Each page sets its own browser title: `<page> | AI Skill Academy`.
- **PAGE-13** On a page change, scroll to the top and move focus to the main content.
- **PAGE-14** Links such as `/#faq` and `/#courses` scroll to that section and focus it. Scrolling stops 7rem above it, clear of the header.

## 5. Site-wide parts

### 5.1 Header

| ID | Requirement |
|---|---|
| HDR-01 | A pill-shaped bar stays 0.75rem from the top while scrolling (1.25rem from `md`) |
| HDR-02 | After 8px of scrolling it turns to frosted glass: 62% white, 16px blur, 1.7 saturation. The change takes 250ms |
| HDR-03 | It stays solid white if the browser has no backdrop blur or the visitor asks for less transparency |
| HDR-04 | From `nav`: Courses, Practice, Leaderboard, Resources, About Us, Talk to Expert, Login, Get Started |
| HDR-05 | The current page's link is blue. Links turn blue on hover in 140ms |

**Courses and Resources menus**

| ID | Control | Requirement |
|---|---|---|
| MENU-01 | Courses, Resources | Open by click, Enter or Space, never on hover. One menu is open at a time |
| MENU-02 | Arrow beside the label | Turns 180° in 200ms while open |
| MENU-03 | Panel, opening | Fades in, dropping 6px into place and growing from 98%, in 200ms |
| MENU-04 | Panel, closing | Fades out over 140ms, to 99% size and 4px up |
| MENU-05 | Escape, outside click | Closes the menu. After Escape, focus returns to its button |
| MENU-06 | "Available Courses" / "Upcoming Courses" tabs | Switch lists. A minimum height keeps the panel from jumping between short lists |
| MENU-07 | A course | Closes the menu and opens that course's preview |
| MENU-08 | Explore All Courses | Goes to `/courses` |
| MENU-09 | Resizing across `nav` | Closes any open menu |

**Mobile menu** (below `nav`)

| ID | Requirement |
|---|---|
| MOB-01 | The menu button opens a full-screen sheet: 240ms, dropping 12px into place. It closes in 180ms |
| MOB-02 | The close button sits exactly where the menu button was |
| MOB-03 | Courses and Resources expand in place, one at a time |
| MOB-04 | Following a link closes the sheet. Closing it by hand returns focus to the menu button |

### 5.2 Buttons

| ID | Type | Requirement |
|---|---|---|
| BTN-01 | All | Shrink to 97% while pressed, 140ms |
| BTN-02 | Main action (CTA) | Has a solid 4px lower edge, like a physical key |
| BTN-03 | CTA, hover | Rises 2px, the edge grows to 6px, a soft shadow appears and the arrow moves 3px right |
| BTN-04 | CTA, pressed | Sinks 3px in 60ms and the edge shrinks to 1px |
| BTN-05 | CTA, edge | The clickable area covers the lower edge, so the button does not flicker as it moves |
| BTN-06 | Outline CTA | The border turns dark on hover. It sinks 1px when pressed |

### 5.3 Dialogs

| ID | Requirement |
|---|---|
| DLG-01 | Opens in 260ms, rising 16px from 98% size. The dark blue backdrop (45%) fades in over 200ms |
| DLG-02 | Closes in 160ms, and the content stays visible until it has faded |
| DLG-03 | Below `sm` it is a sheet at the bottom of the screen |
| DLG-04 | Closes with its close button, Escape or a click on the backdrop |
| DLG-05 | Focus stays inside. On closing it returns to the control that opened the dialog, or to a visible menu button if that control has gone |

**Talk to an expert**

| ID | Requirement |
|---|---|
| EXP-01 | Fields: full name, mobile, email, city, topic (nine choices), date, time, consent. All are required and use the browser's own checks |
| EXP-02 | A notice at the top says requests are not open and nothing is sent or saved |
| EXP-03 | A valid submission shows "This is a preview, so your request was not sent." No request is made |
| EXP-04 | Closing the form discards what was typed |

### 5.4 Footer

| ID | Requirement |
|---|---|
| FTR-01 | Four link groups: Courses, Learning, Company, Support |
| FTR-02 | Below `md` the groups are accordions, and several can be open together |
| FTR-03 | "Back to top" scrolls smoothly, or jumps with reduced motion |
| FTR-04 | "AI SKILL ACADEMY" runs across the full width in large, dark letters |

## 6. Home page

Order: hero, featured courses, four category sections, learning journey, pricing, trust, questions, final invitation, footer.

### 6.1 Hero

| ID | Requirement |
|---|---|
| HERO-01 | Headline "Learn AI & digital tools. By doing." Three lines on phones, two on wider screens |
| HERO-02 | On load the words rise 12px in 500ms. The tool icons fade in and rise 16px, starting 80ms later |
| HERO-03 | A pencil then draws a line under "By doing.": 900ms, after a 500ms delay. The pencil follows the end of the line |
| HERO-04 | "Get Started for Free" goes to `/onboarding`. "Explore Courses" goes to the featured courses |

**Floating tool icons**

| ID | Requirement |
|---|---|
| ICON-01 | Six icons. From `lg` they surround the headline; below that they sit in two rows |
| ICON-02 | Each floats up and down without stopping, on its own timing |
| ICON-03 | From the mouse position, each icon shifts by its own depth, settling over 500ms. Touch does not move them |
| ICON-04 | On hover the icon lifts and tilts in 220ms, and its name appears below in 140ms. Keyboard focus also shows the name |
| ICON-05 | Pressing an icon opens that tool's activity |
| ICON-06 | A pause/play button stops and resumes the floating. It is hidden with reduced motion |
| ICON-07 | Floating pauses while the hero is off screen |

| Tool | Float height | One way | Starts at | Mouse depth |
|---|---|---|---|---|
| ChatGPT | 8px | 3.4s | -1.2s | -9 |
| Google Sheets | 6px | 2.9s | -2.1s | -14 |
| Gmail | 7px | 3.8s | -0.4s | -6 |
| Canva | 7px | 3.1s | -2.6s | 12 |
| LinkedIn | 5px | 3.6s | -1.7s | 7 |
| Google Forms | 8px | 2.7s | -0.9s | 15 |

### 6.2 Scroll transition from hero to courses

The signature effect. The hero's pencil lifts off, travels down with the scroll and underlines "learn next?" in the next section.

| ID | Requirement |
|---|---|
| SCR-01 | Scrolling stays native. The page is never pinned or slowed |
| SCR-02 | Progress runs from 0 at the top to 1 where the courses section meets the header. Scrolling back reverses everything |
| SCR-03 | The pencil trails the scroll by about 180ms, and its full trip takes at least 1,400ms however fast the visitor scrolls |
| SCR-04 | From `lg`, the pencil travels down the gap between the words and the right-hand icons and never crosses the heading |
| SCR-05 | Below `lg`, it leaves past the right edge and comes back under the heading |
| SCR-06 | From `lg`, hero layers lag behind the scroll: headline 8%, supporting text 11%, icons 18%, campus drawings 34%. The hero shrinks to 97% |
| SCR-07 | SCR-06 is skipped on devices with four or fewer processor cores. The pencil still moves |
| SCR-08 | The heading fades in and rises 36px. The course pictures fade in and rise 72px, the middle one first |
| SCR-09 | Anything already on screen before scrolling is never hidden |
| SCR-10 | Positions are measured again after a resize, after fonts load and after the hero's entrance |
| SCR-11 | With reduced motion nothing travels, and both lines are already drawn |

Timing, as a share of progress:

| Stage | From `lg` | Below `lg` |
|---|---|---|
| Pencil lifts | 0 to 0.12 | 0 to 0.03 |
| Pencil travels | 0.12 to 0.74 | 0.03 to 0.80 (out of sight 0.15 to 0.64) |
| Pencil draws the new line | 0.74 to 0.91 | 0.80 to 0.94 |
| Pencil settles with a small hop | 0.91 to 1 | 0.94 to 1 |
| Heading appears | 0.36 to 0.56 | 0.40 to 0.58 |
| Course pictures appear | 0.56 to 0.90 | 0.54 to 0.88 |

### 6.3 Featured courses carousel

| ID | Control or state | Requirement |
|---|---|---|
| CAR-01 | Order | ChatGPT Fundamentals, Canva, LinkedIn, Google Sheets, Gmail, Google Forms, in an endless loop |
| CAR-02 | Automatic | Glides without stopping, 3 seconds per course |
| CAR-03 | Layout | The middle course is full size. Neighbours are 70% and turned 16°. The outer pair are 52% and slightly faded |
| CAR-04 | Previous / Next | Move one course, settling quickly. Repeated presses add up |
| CAR-05 | Pause / Play | Pausing settles on the nearest course. Hidden with reduced motion |
| CAR-06 | Drag or swipe | Starts after 7px of mostly sideways movement and follows the pointer. A flick faster than 0.45px per ms moves one course |
| CAR-07 | After a drag | The click that ends a drag opens nothing |
| CAR-08 | Click the middle course | Opens its preview |
| CAR-09 | Click a side course | Brings it to the middle by the shorter way |
| CAR-10 | Name and description | Fade in over 300ms when the middle course changes. Space is reserved so nothing below moves |
| CAR-11 | "Explore <tool>" button | Opens the middle course's preview |
| CAR-12 | Waiting | Stops while held, off screen, behind a dialog, or until the pictures have arrived |
| CAR-13 | Vertical swipes | Scroll the page as usual |

### 6.4 Category sections

Four sections with the picture on alternating sides. Each has one button that opens that category's course list.

| ID | Requirement |
|---|---|
| CAT-01 | A section plays once, when 35% of it is visible. Its parts fade in and rise 16px over 550ms, one after another (0 to 270ms delays) |
| CAT-02 | Its animation pauses while the section is off screen |

| Category | Picture animation |
|---|---|
| Digital Productivity | A selection steps down three cells (2,300ms, starting at 700ms), then the formula and the total appear |
| Professional & Workplace | Profile lines appear, a ring is drawn (1,200ms), then a badge pops in and is ticked |
| AI & Academic | A question appears, three dots bounce, the answer replaces them and a spark pops in |
| Creative & Applied | A shape slides into place (1,300ms) and alignment guides flash |

### 6.5 Learning journey

Stages: Learn, Practise, Build, Get Certified.

| ID | Requirement |
|---|---|
| JRN-01 | On screens at least 64rem wide and 40rem tall, the picture stays pinned while a block three screens tall scrolls past |
| JRN-02 | The quarter of the block at mid-screen sets the stage. Colours and layers change over 300ms |
| JRN-03 | Clicking a stage selects it and scrolls smoothly to it (jumps with reduced motion) |
| JRN-04 | At Get Certified the budget fades to 45% and a certificate slides in over 600ms |
| JRN-05 | On other screens, all four stages are shown as a list with their own pictures |

### 6.6 Pricing

| ID | Requirement |
|---|---|
| PRC-01 | Three options: one course, a category bundle, all 24 courses. No price is shown, because none is approved |
| PRC-02 | "Choose a course" scrolls to the featured courses |
| PRC-03 | The bundle list changes the tiles, the course names and the "x of 6 planned for launch" count |
| PRC-04 | Courses not planned for launch look quieter in the tiles |

### 6.7 Trust, questions and final invitation

| ID | Requirement |
|---|---|
| TRU-01 | Explains how work is reviewed and links to kanan.co. The reviewer's note slides in when the picture is first seen |
| FAQ-01 | Eight questions. The first is open. One is open at a time, and it can be closed |
| FAQ-02 | Opening takes 220ms and closing 180ms, with height and fade. The arrow turns 180° |
| FAQ-03 | From `lg`, the heading and picture stay in view beside the list |
| INV-01 | "Start Learning for Free" goes to `/onboarding`. "Talk to an Expert" opens the form |

## 7. Catalogue and course preview

**24 courses:** 6 planned for launch and 18 upcoming, with six in each of four categories.

| ID | Requirement |
|---|---|
| CTL-01 | Filter links: All and the four categories. The filter is kept in the address |
| CTL-02 | Each row shows the icon, name, outcome and "Try a lesson" or "Coming soon". Hover turns the name blue and lifts the icon |
| CTL-03 | A row opens the course preview |

**Course preview**

| ID | Requirement |
|---|---|
| PRV-01 | Launch course: description, three skills, level, certificate terms, "Enrol Now" and "Preview Lesson" |
| PRV-02 | Upcoming course: outcome, a "still planning" note and "Register Interest", which explains that interest is not being collected yet |
| PRV-03 | "Enrol Now" goes to `/register?course=<course>` |
| PRV-04 | "Preview Lesson" replaces the picture with a one-question task and moves focus there |
| PRV-05 | Each answer gives its own feedback. A right answer turns green. Visitors can try as often as they like |

**Category list dialog**

| ID | Requirement |
|---|---|
| CDL-01 | Lists the category's six courses. Choosing one opens its preview inside the same dialog |
| CDL-02 | "Back to category" returns to the list, with focus on the course that was opened |

## 8. Onboarding

Full screen, with no site header or footer.

### 8.1 Frame

| ID | Control or state | Requirement |
|---|---|---|
| ONB-01 | Progress bar | Two steps: tool chosen (50%) and activity finished (100%). Moves in 420ms |
| ONB-02 | Going forward | The new screen fades in from 32px right in 320ms. The old one slides 32px left and fades in 180ms |
| ONB-03 | Going back | The same, mirrored. The browser's own Back button also works |
| ONB-04 | Back | Returns to the tools, or leaves onboarding from the tools |
| ONB-05 | Exit | Goes home. If the activity is started but unfinished, asks "Leave for now?" first |
| ONB-06 | "Leave for now?" | "Keep learning" stays, with focus on the exit button. "Exit to homepage" leaves |
| ONB-07 | Refresh | Work is kept for this browser tab |
| ONB-08 | Choosing a finished tool again | Starts it fresh |

### 8.2 Checking an activity

| ID | Control or state | Requirement |
|---|---|---|
| CHK-01 | Check | Says whether the work is right. If not, it gives the specific reason |
| CHK-02 | Wrong | The bar turns amber in 200ms with a light bulb. Titles rotate: "Not quite yet.", "Almost there!", "Good try!". The button reads "Try again" |
| CHK-03 | Right | The bar turns green, a tick is drawn (320ms) and progress fills. The buttons become "Start Learning" and "Try Another Tool" |
| CHK-04 | Changing the work | Clears the feedback |
| CHK-05 | Show a hint | Shows the hint and pulses a ring three times around the next control to use |
| CHK-06 | Skip to the course | Goes to the course page without marking the activity finished |
| CHK-07 | Double click on Check | The second click does nothing |
| CHK-08 | Start Learning | Goes to `/register?course=<tool>` |

### 8.3 The six activities

| Tool | Task | Controls | Right when |
|---|---|---|---|
| ChatGPT | Improve this prompt | Choices for recipient, purpose and tone. The prompt and sample reply update word by word | Admissions office, application deadline, polite |
| Google Sheets | Calculate your total | Cells to press or drag over, a formula field, SUM, AVERAGE and COUNT. The total counts up in 500ms | B5 holds a formula that gives ₹13,000 |
| Canva | Make this poster stand out | Headline text (24 letters), three fonts, three sizes, four text colours, a contrast note | Headline not empty, a font chosen, larger than Small, contrast at least 3 to 1 |
| Gmail | Make this email professional | Three underlined phrases, each with two replacements. Moves to the next phrase by itself | The professional option is chosen for all three |
| LinkedIn | Improve this headline | Choices for direction, skill and goal. The headline is highlighted as it changes | All three chosen, and the goal is not "Please hire me" |
| Google Forms | Create a multiple-choice question | Five question types and four options | A one-answer type (multiple choice or drop-down) with at least three options |

**Google Sheets details**

- **SHT-01** Press cells one after another, or drag, to extend the selection.
- **SHT-02** Arrow keys move between cells. Shift with an arrow extends the selection.
- **SHT-03** Formulas understand `SUM`, `AVERAGE` and `COUNT` over column B, and adding or subtracting cells and numbers.
- **SHT-04** A typed number, such as `=13000`, is refused with a reason.

## 9. Animation and transition reference

| Where | Name | Duration | Delay | Easing | Movement |
|---|---|---|---|---|---|
| Hero words | `rise` | 500ms | 0 | out | 12px up |
| Hero icons | `rise-fade` | 500ms | 80ms | out | Fade, 16px up |
| Hero line and pencil | `draw`, `follow` | 900ms | 500ms | in-out | Drawn left to right |
| Floating icons | `tool-float` | 2.7 to 3.8s | -0.4 to -2.6s | ease-in-out | Up and down, endless |
| Menu open / close | `menu-in` / `menu-out` | 200 / 140ms | 0 | out | Fade, 6px / 4px, 98% / 99% |
| Mobile sheet open / close | `sheet-in` / `sheet-out` | 240 / 180ms | 0 | out | Fade, 12px / 8px |
| Dialog open / close | `modal-in` / `modal-out` | 260 / 160ms | 0 | out | Fade, 16px / 8px, 98% / 99% |
| Backdrop in / out | `fade-in` / `fade-out` | 200 / 160ms | 0 | ease | Fade |
| Accordion open / close | `accordion-in` / `accordion-out` | 220 / 180ms | 0 | out | Height and fade |
| Carousel text | `fade-in` | 300ms | 0 | ease | Fade |
| Category parts | `rise-fade` | 550ms | 0 to 270ms | out | Fade, 16px up |
| Onboarding screen | `ob-forward` / `ob-back` | 320ms | 0 | out | Fade, 32px sideways |
| Old onboarding screen | script | 180ms | 0 | ease-out | Fade, 32px sideways |
| Feedback | `ob-rise` | 260ms | 0 | out | Fade, 10px up |
| Feedback tick | `pg-tick` | 320ms | 120ms | ease-out | Drawn |
| Hint ring | `ob-guide` | 900ms, 3 times | 0 | ease-in-out | Pulse |
| Text arriving | `pg-word` | 180ms a word | 28ms between words | ease | Fade |
| Sheet result | `pg-result` | 320ms | 60ms | out | Fade, from 92% |
| New form option | `pg-rise` | 280ms | 0 | out | Fade, 8px up |
| Changed headline | `pg-changed` | 1,500ms | 0 | ease | Highlight fades |
| Course icon hover | transition | 220ms | 0 | out | 5px up, slight tilt, 102% |
| Header glass | transition | 250ms | 0 | ease | Colour and shadow |

"Out" and "in-out" are the two easing tokens in section 3.

**Course pictures** play a short movement when a course reaches the middle of the carousel, or when first seen elsewhere (`art-*`, 350 to 900ms): for example a letter rises from its envelope or chart bars grow.

**With reduced motion**

- **MOT-01** Floating, drifting, drawing, the scroll journey and the automatic carousel are off.
- **MOT-02** Menus, sheets, dialogs, accordions and onboarding screens open with a 120ms fade.
- **MOT-03** All content and every control still work.

## 10. Accessibility

| ID | Requirement |
|---|---|
| A11Y-01 | A "Skip to content" link appears on first Tab |
| A11Y-02 | Every feature works by keyboard. Focus shows a 2px blue outline with a 3px gap |
| A11Y-03 | Drag actions have a button or keyboard alternative |
| A11Y-04 | Feedback and form results are announced to screen readers |
| A11Y-05 | Decorative artwork is hidden from screen readers |
| A11Y-06 | Continuous movement can be paused (hero icons and carousel) |
| A11Y-07 | Most touch targets are at least 44px high |
| A11Y-08 | Animated text is complete in the page from the start, so screen readers get it at once |

## 11. Data and state

| ID | Requirement |
|---|---|
| DAT-01 | All site text is in [copy.ts](../src/copy.ts), and all courses are in [courses.ts](../src/features/catalogue/courses.ts) |
| DAT-02 | Onboarding work is kept in `sessionStorage` under `academy.onboarding`. It ends with the tab. Damaged data is ignored |
| DAT-03 | Nothing is sent to a server. The site sets no cookies and uses no tracking |

## 12. Not built in the original

These are placeholders in the original, and so in the clone:

- Sign-up, login, enrolment, payment and prices
- Sending the "Talk to an expert" form, and registering interest in a course
- The 12 pages listed in PAGE-10
- Official logo and browser icon

## 13. Observations and recommendations

These are for a decision. The clone matches the original and changes none of them.

| # | Observation | Recommendation |
|---|---|---|
| 1 | The main script is 528 kB (168 kB compressed), and the onboarding script includes tool demonstrations that no page opens | Split the main script, and remove the unused demonstrations |
| 2 | Each tool has three challenges in the code, but onboarding uses one | Confirm whether the other 12 are for later |
| 3 | SCR-07 hides the layered effect on 4-core computers, which are common | Decide whether that limit is intended |
| 4 | LinkedIn's feedback can read "the direction and a skill and a goal" | Use commas, as the ChatGPT activity does |
| 5 | Product logos are trademarks of their owners | Check each owner's brand rules before launch |
