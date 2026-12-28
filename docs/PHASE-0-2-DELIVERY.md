# Student OS delivery — Phases 0–2

Updated: 28 December 2026  
Branch: `main`

This delivery keeps the existing Campusly-derived student workspace as the visual baseline. The PW and Aakash research was used to separate distinct student activities and navigation destinations; their branding and proprietary assets were not copied.

## Reference patterns

- PW distinguishes a personal lecture/study planner from the batch's published class schedule. EduCore now presents those as separate routes.
- Aakash groups dashboard, planning, announcements, tests/performance, doubt support and profile functions into distinct destinations. EduCore's sidebar follows a comparable information hierarchy.
- Research sources:
  - https://www.pw.live/news/pw-tracker-360
  - https://www.pw.live/news/how-to-check-your-pw-lecture-planner-and-upcoming-class-schedule
  - https://play.google.com/store/apps/details?id=com.aakash.myaakashapp

## Phase 0 — Audit and design foundation

### Delivered
- Refined the student-side colour tokens to warm paper, ink, honey and sage. Replaced the tight Inter/monospace-heavy feel in the Campusly surface with a more readable system font stack and larger type hierarchy.
- Increased spacing in page headings, cards, navigation, controls and tables; unified borders, focus states, hover transitions and reduced-motion behaviour.
- Reorganised student navigation into My Space, Learning, Practice & Progress, Support & Community, and Account.
- Kept learner and staff/admin workspace shells separate. Learner versions of shared academic routes use `StudyFrame`; staff/admin routes retain the academic workspace shell.
- Changed internal route loading to a translucent overlay on the currently rendered page rather than an opaque blank-page fallback.
- Added regression checks for the shell, loading overlay, student route boundaries and the Phase 0–2 flows.

### Remaining audit boundary
This is a targeted student OS design-system pass, not a claim that every public, teacher, parent, finance and admin route has been individually redesigned or visually audited. Those shells retain their distinct role-oriented information architecture.

## Phase 1 — Student learning journey

### Delivered
- Overview remains its own dashboard.
- Study Planner is now a distinct page, no longer an alias of Overview. It supports task creation, completion/reopening, removal, due-date grouping and a published-class rail. Task mutations are scoped to the authenticated learner.
- My Courses lists the learner's actual active enrolments. Explore Courses lists published programmes and has search, goal filters, detail pages and honest empty/error states.
- Class Schedule reads published sessions for the selected active enrolment and shows meeting links when available.
- Academic Calendar now uses month, week, day and agenda views, date selection, published class/exam/assignment records and IST display. Organisation and batch scope are retained when moving between related views.
- Profile details can be edited for display name and learning goal. Email and phone are read-only in this form because they require their own confirmation/OTP flows.
- Explore Badges is rebuilt in the shared student shell and derives progress from recorded learning activity.
- My Notes is a private browser-local notebook; Published Notes remains the institution resource catalogue.
- Study Assistant now presents transparent source-library search and links to lessons.

### Data and capability boundaries
- My Notes are saved in the current browser on the current device. They are not cloud-synchronised.
- Badge counts are based on local preview/practice activity. They are not official certificates and do not sync across devices.
- Study Assistant is source-library search, not generative AI; it does not send the learner's question to an external model.
- Email and phone profile changes are intentionally not simulated.

## Phase 2 — Practice and assessments

### Delivered for published examinations
- Test listings read published examination records and account-scoped attempts.
- Published test detail and instructions pages now show the actual examination window, duration and marking scheme.
- Existing authenticated CBT start, answer-saving and submission flows remain backed by the examination service.
- Published results use the exam-result RPC and account-scoped review data.
- Test History now opens the submitted-exam filter rather than the old local demonstration history.
- Published test analysis/solutions routes resolve to the available result review; local demo tests retain their clearly separate demonstration flow.
- Assessment detail and CBT presentation have been aligned to the student design tokens.

### Remaining Phase 2 content boundary
The practice/question-bank/DPP/PY/NCERT/revision/flashcard/mistakes/saved-question/formula-sheet catalogue currently includes original sample/local learning content. It is not represented as a publisher-synced question bank or cross-device attempt history. Those modules need a verified content source and data schema before they can be presented as production-synced services.

## Verification

The workflow `.github/workflows/student-os-checks.yml` runs unit/regression tests, TypeScript and the Next.js production build. The final commit's workflow status is authoritative for the current code state.

Production Cloudflare deployment and authenticated browser visual QA are not claimed by this document.
