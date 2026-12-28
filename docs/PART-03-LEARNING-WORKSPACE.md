# EduCore — Part 03: learner experience and planning

Part 03 is an incremental implementation after the public editorial experience. It retains the existing student shell, route hierarchy, server authorization, assessment system, and the new personal-notebook and AI-assistant work on main.

- A protected `/learn` landing hub now works for an account without an institutional enrolment. The mobile Learn tab and sidebar Learning overview route there; `/learning?org=...&batch=...` continues to be the actual institution-scoped curriculum.
- Dashboard separates independent study lessons from institution curriculum. It shows an explicit active course link, prioritised real personal tasks, and upcoming published class records. Empty results and unavailable source queries are not treated as interchangeable.
- Personal task priority uses India calendar dates: overdue, due today, upcoming, and undated. The planner validates real dates and month ranges, maintains selected days and course scope, distinguishes upcoming sessions from personal tasks, and provides a separate selected-day class list.
- An explicit invalid organisation/batch selection cannot fall through to another course's schedule. My Courses also matches both institution and batch before displaying a session.
- Mobile sidebar has a keyboard-operable disclosure, Escape handling, focus containment, and active dock icons. New learning hub surfaces are scoped to the student shell; reduced motion is retained.
- No database schema, role grant, admission, payment, assessment, or external AI provider settings were changed. Existing personal records and authorization remain authoritative.

## Acceptance
Source/functional helper tests cover leap days and invalid dates, IST activity calculations, task priority, course-scope isolation, protected routing, unavailable states and drawer semantics. Explicitly gated QA fixtures cover the Learn hub with active and absent enrolment, unavailable records and mobile navigation. Full CI and Cloudflare deployment must be verified independently; live institution and provider checks require designated test accounts.
