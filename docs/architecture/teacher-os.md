# 02 — Teacher OS
[Master index](README.md) · Existing /teacher, /teacher/[section], /teacher/attendance; shared /learning, /classes, /assessments, /discussions, /whiteboard, /calendar. Target: a teaching control center, with all batch operations authorized on server.

## Navigation and screen inventory
| Area | Screens and tasks |
|---|---|
| Overview | Assigned batches, today's agenda, attendance gaps, grading queue, doubts, action reminders |
| Batches | Roster, active/withdrawn status, curriculum, learner overview, authorized accommodations |
| Curriculum studio | Subject/chapter/topic, lesson draft, editor, resources, versions, preview, submit/publish with approval |
| Class studio | Timetable, plan, live room, recording, whiteboard, reschedule/cancel, materials, visibility |
| Attendance | Session roster, present/late/absent/excused/unmarked, draft review, record, correction history |
| Test studio | Bank, author items, solutions, rubric, time, shuffle, accessibility, preview, publish, attempt monitor |
| Assignments | Author rubric/due date, receive submissions, annotate, grade, feedback, release queue, appeals |
| Gradebook | Grade items, weighting policy, missing status, moderation, publish/corrections, export if allowed |
| Engagement | Doubts inbox, cohort threads, announcements, moderation, office hours |
| Insights | Batch progress, mastery reports, attendance, flagged learning support, intervention notes |
| Calendar | Sessions, assignments, tests, reminders, conflicts, availability |
| Personal | Profile, security, alerts, teaching support, org switch, private drafts |

## End-to-end flow
```mermaid
flowchart TD
 A[Sign in and verify staff MFA] --> B{Assigned active batch?}
 B -- No --> C[Empty state: request admin assignment]
 B -- Yes --> D[Teaching dashboard and roster]
 D --> E[Plan curriculum and lesson]
 E --> F[Draft content and session]
 F --> G{Authorized for publication?}
 G -- No --> H[Request review and revise]
 H --> F
 G -- Yes --> I[Publish class and materials]
 I --> J[Teach, whiteboard, recording]
 J --> K[Record and review attendance]
 K --> L[Create tests and assignments]
 L --> M[Publish immutable assessment version]
 M --> N[Receive submissions]
 N --> O[Auto score eligible items and manual grading]
 O --> P{Moderation and release approved?}
 P -- No --> O
 P -- Yes --> Q[Release feedback and grades]
 Q --> R[Review progress and plan intervention]
 R --> D
```

## Detailed workflows
- Onboarding: administrator verifies teacher, role and assigned batches. Sign in and satisfy MFA; if assignment removed or org switched, invalidate selection and fail closed. Never infer teacher access from role alone.
- Planning: select batch/curriculum; create draft lesson, add rich text/math/PDF and materials, validate copyright/accessibility and visibility; preview; request approval when required; publish version; revisions create new versions with history. Admin sees review state, student sees published version only.
- Scheduling and delivery: choose time zone/time window, conflict check; draft → published → active → ended or canceled; notifications only on real publish/reschedule; secure authorized join; avoid recording without permissions and configured policy; recording processing/failed/ready states.
- Attendance: load eligible enrolled roster for started published session; mark statuses explicitly; leave missing unmarked; preview batch corrections, submit with idempotence; record actor, source, reason and time. No marking inactive/out-of-scope learner; no false attendance based on UI state. Parent view updates from committed scoped data.
- Assessment: question bank and rubric private; draft version, configure allowed attempts, deadlines and accommodation; preview as test-only, validate, publish immutable snapshot; never edit existing attempt keys. Existing native MCQ/timed/assignment support remains; expanded gradebook and moderation reserved J.
- Grading: queue by due date, missing/unsubmitted distinct; auto score permitted answers, manual rubric, evidence/feedback, save draft, moderation and release; students/parents see only permitted released results; regrade creates versioned event and audit; appeal routes to authorized review; no silent edits.
- Discussions and support: respond to permitted questions, tag, resolve, reopen, moderate or escalate safety issue; avoid sharing confidential learner details on cohort thread. Interventions require human review and support rather than automated punitive action. Parent communication via approved channels; direct messaging rules and notification delivery reserved K.
- Analytics: show honest denominators, freshness, batch assignment scope; avoid ranking learners publicly or implying causal diagnosis. Export allowed subset with policy and audit.
- Handover: transfer assigned teacher via admin, preserve historical authorship/records, revoke future edit rights, do not delete academic history.

## Data and contracts
Teacher assignments; scoped roster projection; content drafts/versions; session; attendance; assessment version/item/snapshot; rubric, submission, grade event, released grade; discussion moderation; calendar and private task queue. Emit curriculum.published, session.published/rescheduled/canceled, attendance.recorded/corrected, assessment.published, grade.released/corrected, doubt.answered. Use transaction and audit; repeated submit idempotent, concurrent edits conflict rather than overwrite.
## Acceptance gates
MFA and assigned-batch isolation; teacher A cannot edit teacher B's batch; removed teacher cannot write; attendance only eligible learner/session; correction reason and audit; draft answer keys inaccessible; concurrent version handling; publication notification once; grade moderation and result visibility; no private student data in non-targeted export; mobile roster, keyboard gradebook, caption support; errors preserved without silent data loss. Existing admin/teacher functions retained.
