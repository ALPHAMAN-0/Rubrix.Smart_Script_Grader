# TDD evidence: Rubrix static frontend mockup

**Source plan:** none. The user journeys below come from the eight screens in
`doc/SmartScriptGrader.pen` (page "Rubrix UI — Colorful"). The work was done test-first, on
branch `feature/frontend-mockup`, 5 December 2026.

## User journeys

1. As a visitor, I want to see what Rubrix does and open the demo, so I can judge it in a minute.
2. As a teacher, I want to see what waits for me and continue to the next script.
3. As a teacher, I want to split a question's marks into rubric points that Rubrix can check.
4. As a teacher, I want to upload a stack of scripts and see which ones need me.
5. As a teacher, I want to see the handwriting beside each suggested mark, change any mark and
   accept it, with every total following my change.
6. As a teacher, I want to see where my class lost marks and who needs support.
7. As a student, I want my result in Bangla and to see where I lost marks on a question.

## RED → GREEN, by task

| Task | RED (command, result) | GREEN (command, result) |
| --- | --- | --- |
| Shared logic, data and components | `pnpm test`: 10 of 10 files failed at import (modules did not exist). Commit `720d361` | `pnpm test`: 77 of 77 passed. Commit `ea5acb9` |
| ScriptSheet options for students (`showDoubt`, `digits`, `label`) | `pnpm vitest run src/components/script`: 2 failed, 7 passed | same command: 9 of 9 passed |
| 01 Landing Page | `pnpm vitest run src/components/landing`: 5 of 5 files failed (components and page `metadata` missing) | same: 25 of 25 passed |
| 02 Dashboard and 04 Upload | `pnpm vitest run src/components/dashboard src/components/upload`: 28 of 28 failed against empty stubs | same: 32 of 32 passed |
| 03 Create Exam and 06 Analytics | `pnpm vitest run src/components/exam src/components/analytics`: 36 of 36 failed against empty stubs | same: 43 of 43 passed |
| 05 Script Review | `pnpm vitest run src/components/review`: 24 of 24 failed against an empty stub | same: 25 of 25 passed |
| 07 and 08 Student screens | `pnpm vitest run src/components/student`: 11 failed, 1 passed (the placeholder already met the "embedded" case) | same: 25 of 25 passed |
| End-to-end journeys | `e2e/*.spec.ts` written with the first commit, before any screen existed | `pnpm build && pnpm test:e2e`: 45 passed, 1 skipped (desktop-only sidebar test on the phone project) |

## What the passing tests guarantee

| # | Guarantee | Where | Type |
| --- | --- | --- | --- |
| 1 | Nusrat's marks add up to 22 / 30 (73%), and question 3's rubric points add up to its 3.5 / 5 | `src/data/demo.test.ts` | unit |
| 2 | The class data gives an average of 64%, 41 of 42 passing, top score 27, bands 1/4/12/18/7, and the same five students under half as the support table | `src/data/demo.test.ts` | unit |
| 3 | 14 scripts wait for review (40 marked − 26 approved), on the dashboard and in the sidebar | `src/data/demo.test.ts`, `src/components/app/AppSidebar.test.tsx` | unit |
| 4 | The upload batch has 19 scripts: 15 ready, 2 in progress, 2 needing the teacher; 18 named students | `src/data/demo.test.ts`, `src/components/upload/*.test.ts*` | unit |
| 5 | Marks step in halves (or whole marks when halves are off) and stay between 0 and the maximum | `src/lib/marks.test.ts`, `src/components/ui/MarkStepper.test.tsx` | unit |
| 6 | Bangla numerals and half marks print as ২২, ৩½ | `src/lib/marks.test.ts` | unit |
| 7 | Status is always an icon plus words | `src/components/ui/StatusBadge.test.tsx` | component |
| 8 | Changing a rubric mark updates the question total, the script total (22 → 22.5), the red pen on the page and the Accept button ("Accept 4 marks") | `src/components/review/ReviewScreen.test.tsx`, `e2e/review.spec.ts` | component, e2e |
| 9 | The red-pen layer can be switched off | `src/components/script/ScriptSheet.test.tsx`, `e2e/review.spec.ts` | component, e2e |
| 10 | Picked files stay in the browser: `fetch`, XHR and `sendBeacon` are never called | `src/components/upload/UploadScreen.test.tsx`, `src/components/student/*.test.tsx` | component |
| 11 | Every design frame has a route that loads with its heading, no page errors and no sideways scroll at 1440 and 390 | `e2e/navigation.spec.ts` | e2e |
| 12 | Landing → demo dashboard → next script; student result → question 3 → back | `e2e/navigation.spec.ts`, `e2e/student.spec.ts` | e2e |

## Round 2: logo and every function working

| Task | RED | GREEN |
| --- | --- | --- |
| Demo store and settings | `pnpm vitest run src/lib/store.test.ts src/lib/settings.test.tsx`: both files failed at import | 16 of 16 passed. Commits `75f98ef` (RED) and `28a90ce` (GREEN) |
| New logo | `pnpm vitest run src/components/brand`: 5 of 7 failed | 7 of 7 passed |
| Exam content, script pages, practice set, ScriptSheet v2 | each new data file failed at import; ScriptSheet page tests 13 of 17 failed | 137 passed across data, script and lib |
| Bangla landing and sign in | 20 failed, 21 passed; 3 files failed at import | 48 of 48 passed |
| Exams list, students, settings, workspace menu | 7 files failed at import; 7 sidebar tests failed on old behaviour | 70 of 70 passed |
| Upload, dashboard, analytics, practice sets | upload 34, dashboard 6, analytics 3 failed; practice sets failed at import | 116 of 116 passed |
| Script review (6 questions, 4 pages, queue, flag) | 44 failed, 13 passed; route file failed at import | 73 of 73 passed |
| Exam editor, details, review and release | try-rubric failed at import; exam data 21 failed; editor 31 failed | 108 of 108 passed |
| Student feedback 1–6, practice, profile | 27 failed, 51 passed; 3 files failed at import | 75 of 75 passed |
| Sidebar review count follows approvals | 2 failed, 12 passed | 25 of 25 passed |
| Dashboard Q5 check points at Nusrat's unsure word | 1 failed, 32 passed | 20 of 20 passed |
| End-to-end flows (`e2e/flows.spec.ts`) | written before the round's screens were combined | 112 passed, 2 skipped (desktop-only tests on the phone project) |

## Coverage

Round 1: `pnpm test:coverage` gave 27 files and 230 tests passed (96.56% statements, 93.11%
branches, 97.66% functions, 96.83% lines).

Round 2: `pnpm test:coverage` gives 58 files and 648 tests passed. Coverage is 98.74%
statements, 95.28% branches, 99.17% functions and 99.17% lines. The 80% gate is set in
`vitest.config.mts`.

## Known gaps

- The pointer tooltips on the analytics charts can't be reached by keyboard. The same numbers are
  in hidden data tables.
- Only Nusrat Jahan's script has handwritten pages. The review queue lists the other 13 scripts
  with their totals and flags and says plainly that their pages are not part of the demo.
- Reading handwriting from a photo and sending anything (photos, messages, released results) need
  the backend, which the competition only allows from 11 December. Those actions stay in this
  browser and say so.
