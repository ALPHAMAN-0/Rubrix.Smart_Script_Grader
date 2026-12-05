# Rubrix frontend (static mockup)

The clickable frontend mockup for **Rubrix: Smart Script Grader**, built from the design in
[`doc/SmartScriptGrader.pen`](../doc/SmartScriptGrader.pen) (page "Rubrix UI — Colorful").

> [!IMPORTANT]
> Competition rule: until **11 December 2026, 12:00 PM** this folder is a **static frontend only**.
> No backend, API routes, server actions, database or AI code. `next.config.ts` sets
> `output: "export"`, so the build is plain HTML, CSS and JS. Every screen uses fictional sample
> data from [`src/data/demo.ts`](src/data/demo.ts), and nothing leaves the browser.

## Screens

| Design frame | Route | What you can try |
| --- | --- | --- |
| 01 Landing Page | `/` | Change a rubric mark in "For teachers"; jump to each section |
| 02 Teacher Dashboard | `/teacher/` | Filter exams; continue to the next script |
| 03 Create Exam & Rubric | `/teacher/exams/new/` | Split marks across rubric points, add a point, set marking rules |
| 04 Upload Scripts | `/teacher/upload/` | Pick files (kept in the browser), search the batch, page through it |
| 05 Script Review | `/teacher/review/` | Change marks and watch the totals and red pen follow; hide the marks; accept |
| 06 Class Analytics | `/teacher/analytics/` | Topics, score bands, progress, students who need support |
| 07 Student Result (Mobile) | `/student/` | Bangla result with marks for every question |
| 08 Student Feedback (Mobile) | `/student/questions/3/` | Where the marks went on question 3, with the teacher's note |

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript · Tailwind CSS 4 · lucide-react ·
Vitest + Testing Library · Playwright. Fonts from Google Fonts via `next/font`: Tiro Bangla,
Hind Siliguri, IBM Plex Mono, Atma, Kalam, Caveat.

## Commands

```bash
pnpm install
pnpm dev             # http://localhost:3000
pnpm test            # unit and component tests (Vitest)
pnpm test:coverage   # with the 80% coverage gate
pnpm build           # static export to out/
pnpm test:e2e        # Playwright against out/ (run pnpm build first)
pnpm lint && pnpm typecheck
```

## How it is organised

```
src/
  app/                 routes; teacher screens share AppShell via route groups
    teacher/(workspace)/   sidebar layout: dashboard, exams/new, upload, analytics
    teacher/(focus)/       icon-rail layout: review
    student/               phone-first column
  components/
    ui/ brand/ app/        Button, StatusBadge, MarkStepper, Segmented, Logo, AppShell
    script/ScriptSheet     the handwritten page with its red-pen layer (scales with its box)
    rubric/RubricReviewCard  question 3 marked point by point
    <screen>/              one folder per screen
  data/demo.ts         the one fictional class every screen shows
  lib/                 marks, Bangla numerals, analytics, dates
e2e/                   one test per design frame, plus the main user journeys
```

Design tokens live in `src/app/globals.css`. Set `data-palette="classic"` on `<html>` to switch
from the colorful palette to the neutral "Red pen, with reasons" one.

## Tests first

This frontend was built test-first. The tests in `src/data/demo.test.ts` keep the numbers on
different screens in agreement (Nusrat's 22 / 30, the class average of 64%, the 14 scripts waiting
for review). See [`docs/tdd/frontend-mockup.tdd.md`](docs/tdd/frontend-mockup.tdd.md) for the
RED/GREEN evidence.
