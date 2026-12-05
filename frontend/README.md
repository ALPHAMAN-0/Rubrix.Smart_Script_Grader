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
| 01 Landing Page · 09 Bangla | `/` · `/bn/` | Switch language; change a rubric mark in "For teachers" |
| 10 Sign In | `/signin/` | Continue as the demo teacher or the demo student (no accounts) |
| 02 Teacher Dashboard | `/teacher/` | Counts follow your approvals and releases; each item opens the exact row or question |
| 11 Exams & Rubrics | `/teacher/exams/` | Filter and search exams; each one opens its next step |
| 03 Create Exam & Rubric · 03b · 03e | `/teacher/exams/new/` · `details/` | Edit all six questions, add, move or remove them; "Try your rubric" marks a typed answer |
| 03c Review & Release | `/teacher/exams/release/` | Release approved results (and undo) |
| 04 Upload Scripts · 04b · 04c | `/teacher/upload/` | Add files to the batch, ask for a clearer photo, match a script, run marking |
| 05 Script Review · 05b–05e | `/teacher/review/` (`?q=1`–`6`) | All six questions on four pages; change marks, accept, flag, review queue |
| 06 Class Analytics · 06b | `/teacher/analytics/` · `practice/` | Compare exams, share; approve and send practice sets |
| 12 Students | `/teacher/students/` (`?roll=N`) | Search and sort the class; open a student's history |
| 13 Settings | sidebar gear | Interface language, colourful or classic palette, reset the demo |
| 07 Student Result (Mobile) | `/student/` | Bangla or English result; every question opens its feedback |
| 08 Student Feedback (Mobile) | `/student/questions/1/` – `6/` | Where the marks went, the teacher's note, ask the teacher |
| 15 Student Practice · 16 Profile | `/student/practice/` · `/student/me/` | Five Newton's-law questions with checking; history and sent questions |

What you change is kept in this browser's localStorage (see `src/lib/store-keys.ts`) so it
follows you across screens. Settings → Reset demo clears it. Nothing is sent anywhere.

The logo (an R whose leg is the teacher's red tick) is in the "00 Brand" frame of the design
file and in `src/components/brand/Logo.tsx`.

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
