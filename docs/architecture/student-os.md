# 01 — Student OS
[Master index](README.md) · Existing entry: /home and /workspaces; institutional learning routes are shared. Target: a learner-first operating environment, not a marketing dashboard.

## Navigation and screen inventory
| Area | Screens / capabilities | Data and state |
|---|---|---|
| Start | Today's schedule, continue studying, upcoming deadlines, unread feedback, study goals | Own data; demo clearly separated |
| Explore | Catalog, course search/filter, exam/category, public detail, scholarship and admission | Published catalog only |
| My learning | My batches, enrollment detail, syllabus, subject, chapter, lesson list, resume | Active enrollment or entitlement |
| Classroom | Timetable, session detail, join live, recording, supplemental materials, attendance view | Published accessible sessions |
| Practice | Topic practice, PYQs, question bank, revision, bookmarks, notes, flashcards, weak topics | Own answers and permitted content |
| Assessments | Test list/detail/instructions, eligible attempt, answer palette, timer, review and submit, result, solutions, appeals | Locked version, own attempts |
| Assignments | Due list, rubric, draft, attached files/text, submission receipt, feedback/resubmit | Own submissions and allowed revisions |
| Doubts | Ask question, thread, teacher reply, solved state, report abuse | Scoped course discussion |
| Resources | Digital library, notes/PDF, whiteboard read/share, saved items, downloads where allowed | Authorized resources only |
| Progress | Personal completion, released marks, attendance, strengths/weakness, goals, certificates | Explain metric denominators |
| Store | Product, wishlist, cart, checkout, order, receipt, entitlement/refund status | Demo now; production ledger I |
| Community | Cohort discussion, moderation, announcements, events | No private peer records |
| Personal | Profile, study preferences, notification center, accessibility, security, linked guardian view, support | Account/consent scope |

## End-to-end flow
```mermaid
flowchart TD
 A[Discover course or open invitation] --> B{Signed in?}
 B -- No --> C[Sign-in or register]
 C --> D[Complete profile and study goal]
 B -- Yes --> E[Choose consumer or authorized institution]
 D --> E
 E --> F{Enrollment entitlement exists?}
 F -- No --> G[Free offer, invite, admission or checkout]
 G --> H{Approved and confirmed?}
 H -- No --> I[Pending, declined or payment failed: support/retry]
 H -- Yes --> J[My batches]
 F -- Yes --> J
 J --> K[Subject, chapter, lesson]
 K --> L[Watch/read/join and save progress]
 L --> M{Assessment or task due?}
 M -- Yes --> N[Instructions and eligibility]
 N --> O[Attempt or submission]
 O --> P[Submit and receipt]
 P --> Q[Await released result]
 Q --> R[Feedback and revision]
 M -- No --> R
 R --> S[Update plan, ask doubt, continue]
 S --> K
 S --> T[Completion or next enrollment]
```

## Detailed journeys and branches
- First visit: public browsing requires no account; registration/verification or federated login; handle existing account, forgotten password, expired link, no network. Institutional invitation does not grant access until scoped membership and enrollment are active. Personal consumer account does not require membership. Preserve intended safe return route.
- Study: course → subject → tagged topic → lesson → authorized asset. Persist server progress/checkpoint with idempotency; resume on another device. Support resource unavailable, unpublished, expired entitlement, offline and version-changed state. Never indicate download works without authorized asset. Personal notes are private by default.
- Live class: show local start time and status; eligibility before join; lobby, reconnect, class cancellation, reschedule, device permissions, transcript/recording controls. Join tokens short-lived; do not equate connection with attendance unless policy explicitly defines verified rule.
- Test: read rules and accommodations → eligibility → server attempt creation → save answers with acknowledgements → flag/review → confirm submit or server deadline finalization → receipt. Client timer not authoritative. Reconnect from saved state; duplicate requests cannot create extra attempts; answer key never sent before permitted release. Show provisional versus final outcome, grading pending, correction and appeal.
- Assignment: view rubric and deadline; save draft, upload sanctioned file, scan/validate, submit revision, get receipt. Late/resubmit depends on policy; teacher feedback appears only when released. Failed upload is not submitted.
- Doubt: select lesson/topic, compose, attach allowed material, submit, follow status, reply, mark solved or reopen; harassment report routes to moderation; no public personal information.
- Progress: trends with explicit time window, source, denominator and data freshness. Missing or unmarked scores are not zero. Show actionable practice recommendations but avoid deterministic labels about ability.
- Commerce: display price/currency/refund terms and demo label; target trusted checkout and entitlement only after verified settlement, pending and failure path, refund request/status. No student-side access grant by local state. Underage payer authorization workflow as applicable.
- Completion/exit: certificate only if approved criteria and verified completion; expired/withdrawn enrollment handled per retention and access policy; export own allowed records, contact support.

## Core records and contracts
Enrollment, entitlement, curriculum release, session, progress checkpoint, practice history, bookmark, note, assessment attempt/response, assignment submission, released grade, attendance projection, personal notification, support case. Actor accesses only owned or permitted content; no cross-student comparisons or private peer info. Emit lesson.progressed, assessment.submitted, assignment.submitted, doubt.created, enrollment.completed; consumers update teacher queue and scoped parent summary after commit (not direct cross-OS writes).

## UI states and quality gate
Responsive study home, persistent lesson return path, readable math/PDF, accessible keyboard-only test palette, reduced-motion and captions where available. Show no enrollment/no schedule/no result/missing records distinctly, conflict and reconnect states with retry. Verify: anonymous cannot see paid/private content; student A cannot access B's attempt; deadline enforced offline/reconnect; entitlement expiry, payment retry/duplication, stale progress, accessible exam workflow, accurate released grade, archive/withdrawal, mobile 320 px and desktop. Current demo store must remain demo until Part I acceptance.
