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

## Current delivery note

The Overview structure has been refactored toward the LearnTube hierarchy using EduCore data and original artwork/CSS. A Playwright preview route and browser smoke test are the next verification gate. The other route references remain mapped here and should be implemented as their own page-specific work, not described as completed solely because they are documented.
