# EduCore student visual reference targets

Updated: 28 December 2026  
Branch: \`main\`

This is the durable reference register for the student workspace refresh. It records the source screenshot/page selected for each route family and the layout characteristics to translate into original EduCore components.

These references are third-party works. EduCore may adopt general interaction conventions and information architecture, but must not copy third-party brand marks, illustrations, bespoke artwork, proprietary content, or a pixel-identical composition. Use EduCore names, authenticated data, original CSS/illustrations, and its ivory / honey / sage design tokens.

## Primary reference — Student Overview

**Selected source:** LearnTube Student Dashboard by Srishti Arora  
**Reference page:** https://fueler.io/srishtiarora/student-dashboard  
**Reference screenshot:** https://fueler.io/storage/users/timeline_image/1693768104-etnlb3ifchfmcrcrqi3a.jpg

Layout elements to translate:
- Persistent left student navigation.
- Top search and account controls.
- Personalized welcome banner with a single friendly illustration.
- Main learning-progress section with compact rows, progress bars and a clear view-all action.
- Right rail with a month calendar, schedule activity and one next-action panel.
- Lower learning-activity visualization and badges/achievement entry point.

EduCore implementation: \`/home\` via \`src/components/study/student-home.tsx\`. The dashboard uses actual active enrolments, published classes, self-study lesson completion, planner tasks and institutional announcements. It does not invent course percentages, streaks or certificates when the database does not provide those records.

## Route-specific references

| EduCore route | Reference | Intended visual translation |
|---|---|---|
| \`/classes\` and Overview timetable | Aakash Learning Portal case study | Week-aware schedule, clear live-class affordance, next-session priority and compact test/class activity. [Reference](https://www.linkedin.com/pulse/increasing-student-attendance-50-aakash-learning-portal-dhilip-kumar-e0llc) |
| \`/learning\` | Codelingo course workspace visual | Course workspace hierarchy: course identity, curriculum/content canvas, clear secondary information rail and task-focused navigation. [Reference collection](https://www.subframe.com/tips/video-website-design-examples) |
| \`/study\` and \`/calendar\` | AI Study Studio Study Planner | Month/week/day planning, progress state, task list, upcoming work and quick task creation. [Reference](https://aistudystudio.com/) |
| \`/tests\` and CBT routes | EduBridge CBT dashboard | Exam status, scheduled/ongoing exam panels, visible timer and question navigation; live exam remains distraction-reduced. [Reference](https://edubridgeerp.in/cbt) |
| \`/progress\` and \`/achievements\` | LearnAI Progress dashboard | Learning trend, progress summary, earned/in-progress badges and clear achievement states. [Reference](https://dribbble.com/shots/26766273-LearnAI-Smart-Learning-Dashboard) |
| Academic summary / learner record surfaces | Ronas IT Student Portal | Compact academic facts, attendance/schedule/task hierarchy, readable lists and clear status markers. [Reference](https://dribbble.com/shots/26270402-Student-Portal-Dashboard-Web-App-Design) |

## Fidelity and data rules

1. Match the visual hierarchy and the user's task flow, not third-party logos, exact assets, text, illustration or a pixel-for-pixel proprietary design.
2. Do not invent progress, attendance, streaks, certificates, scores or course completion. Use the field's actual source and disclose local-only/demo records.
3. Keep the StudentFrame navigation and responsive behavior; route content should use page-specific compositions rather than repeating a dashboard template.
4. Use the shared warm paper / honey / sage palette and readable EduCore typography.
5. Keep keyboard focus, reduced-motion support, small-screen layouts and semantic landmarks.
6. A source commit is not a browser audit or deployment. Playwright artifacts and a live Worker check must be reported separately from source-level tests.

## Implementation state — 28 December 2026

The reference map is now applied as route-specific EduCore styling and composition, not as pasted third-party assets:

- **Overview (/home)** — LearnTube hierarchy: personalized banner, course progress rows, calendar rail, upcoming timetable, study snapshot, activity visual and badges entry. Real student records only.
- **Study Planner (/study) and Academic Calendar (/calendar)** — AI Study Studio-inspired month view, next/previous month controls, class/deadline markers, task creation and hand-off to FullCalendar at the selected month. Month/week/day/agenda remain available in the full calendar.
- **Class Schedule (/classes)** — Aakash-inspired seven-day strip, per-day counts, selectable date and a next-class card; original published session list and live meeting links remain intact.
- **Course workspace (/learning)** — Codelingo-inspired information hierarchy translated into a course identity banner, curriculum chapters, lesson content and secondary course tools.
- **Tests/CBT** — EduBridge-inspired exam-status cards and warm status accents; the existing published exam, timed attempt, question navigation and result RPC flow remain the source of truth.
- **Progress and badges (/progress, /achievements)** — LearnAI-inspired progress hierarchy and milestone cards; no fictitious XP, certificates or institution-issued achievements are created.
- **Profile and academic summary** — Ronas-inspired compact academic facts and status hierarchy, using current account-scoped information.

### Verification

The repository now has a non-production-only preview at /qa/student-overview and a desktop/mobile Playwright audit in e2e/student-reference.spec.ts. The preview uses synthetic fixture data and returns 404 in production. The workflow captures screenshots in the educore-student-overview-playwright artifact. A failed Playwright run is treated as a defect to fix, not as a visual pass.

Source changes, CI, browser screenshots, authenticated user-data QA, and Cloudflare production deployment are separate checks. Do not claim authenticated production visual QA or deployment based only on a successful source build.

### Fidelity and limitations

These are third-party reference works. EduCore reproduces the broad page hierarchy, user flow, spacing and interaction patterns with original EduCore design tokens and artwork. It does not copy third-party logos, illustrations, text, proprietary assets or pixel-identical styling. This is deliberate: the target is a closely aligned EduCore student experience, not a counterfeit of another product.
