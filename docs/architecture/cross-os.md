# Cross-OS workflows, lifecycle state machines and acceptance
[Master index](README.md) · This is the authoritative interaction design, not evidence that every target workflow is implemented.

## 1. Institution onboarding and guardian relationship
```mermaid
sequenceDiagram
 participant A as Admin OS
 participant S as Student OS
 participant T as Teacher OS
 participant P as Parent OS
 participant D as Shared authorization and records
 A->>D: Create term, course, batch and approved membership
 A->>D: Assign teacher to batch
 A->>D: Activate eligible learner enrollment
 D-->>T: Assigned batch available
 D-->>S: Enrolled batch available
 P->>D: Request guardian relationship
 A->>D: Verify authority and record decision
 D-->>P: Allow targeted child projection
 Note over D,P: No link until verified; revoke access immediately
```

## 2. Class lifecycle and attendance
```mermaid
sequenceDiagram
 participant T as Teacher OS
 participant D as Academic service
 participant A as Admin OS
 participant S as Student OS
 participant P as Parent OS
 T->>D: Draft lesson and session
 opt Approval required
 D-->>A: Review request
 A->>D: Approve publication
 end
 T->>D: Publish authorized session version
 D-->>S: Session available
 D-->>P: Permitted schedule update
 S->>D: Request authorized join and materials
 T->>D: Submit attendance for eligible roster
 D->>D: Validate, commit, audit, emit event
 D-->>S: Own attendance
 D-->>P: Linked learner attendance projection
 D-->>A: Scoped operational report
```
Canceled session must not count as absence. Correction retains recorded history, and recipient delivery obeys active permissions.

## 3. Assessment and grade release
```mermaid
sequenceDiagram
 participant T as Teacher OS
 participant A as Admin OS
 participant D as Assessment and grade domain
 participant S as Student OS
 participant P as Parent OS
 T->>D: Publish assessment version with server rules
 S->>D: Start eligible attempt
 D-->>S: Questions and server-authoritative deadline
 loop Save responses
 S->>D: Save response with revision
 D-->>S: Acknowledged saved response
 end
 S->>D: Submit or server finalizes deadline
 D-->>S: Receipt, grading pending
 D-->>T: Submission queue
 T->>D: Grade and feedback draft
 opt Moderation required
 A->>D: Approve or return for revision
 end
 T->>D: Authorized release action
 D-->>S: Released grades and feedback
 D-->>P: Permitted released summary
 D-->>A: Scoped reports
```

## 4. Commerce and entitlement (Part I reserved)
```mermaid
sequenceDiagram
 participant U as Student or authorized parent
 participant C as Commerce service
 participant V as Payment provider
 participant D as Ledger and entitlements
 participant A as Finance admin
 U->>C: Request quote and checkout
 C->>D: Create pending order with price snapshot
 C->>V: Create provider checkout
 V-->>U: Provider payment interface
 V->>C: Signed payment event
 C->>C: Authenticate event and deduplicate
 C->>D: Reconcile amount/currency and commit settlement
 D->>D: Apply entitlement rule atomically or durable job
 D-->>U: Receipt and authorized access state
 D-->>A: Reconciliation status
 U->>C: Refund request if applicable
 A->>C: Authorized review with audit
 C->>V: Approved refund operation
 V->>C: Verified refund event
 C->>D: Compensating ledger/entitlement updates
```
Pending, failure, provider unavailable, duplicate, mismatch, chargeback and manual reconciliation deliberately visible. No optimistic payment success or local entitlement. Financial transactions do not launch in this blueprint.

## 5. Support, moderation and correction (K/J reserved)
```mermaid
flowchart TD
 S[Student or linked parent submits concern] --> Q[Scoped case with receipt]
 Q --> R{Academic, attendance, finance, safety or account?}
 R --> T[Authorized teacher queue]
 R --> F[Authorized admin or finance queue]
 R --> X[Restricted safeguarding/support queue]
 T --> V[Investigate evidence and propose resolution]
 F --> V
 X --> W[Follow approved safety escalation policy]
 V --> M{Correction requires approval?}
 M -- Yes --> A[Authorized review]
 M -- No --> C[Commit scoped response or versioned correction]
 A --> C
 C --> N[Notify permitted requester]
 W --> N
 N --> Z[Close, reopen or appeal with retained audit]
```

## Lifecycle matrix
| Object | Allowed primary states | Important invariants |
|---|---|---|
| Membership | invited → active → suspended/revoked | Workspace access rechecked; invitation not active |
| Course/batch | draft → published → archived | Published content versioned; archive preserves history |
| Enrollment | pending → active → completed/withdrawn/expired | Unique active relation where applicable; entitlement separate |
| Teacher assignment | pending → active → ended/revoked | No access after end; history retained |
| Guardian | requested → reviewing → verified/rejected → revoked | Evidence-based, org and learner scope; no self-verification |
| Content | draft → review → published → superseded/archived | Learner sees eligible published version |
| Session | draft → published → active → ended; canceled branch | Valid time and eligible batch; cancellation suppresses attendance denominator |
| Attendance | unmarked → present/late/absent/excused → corrected | Unmarked not absence; reason/audit for correction |
| Assessment | draft → published version → closed/archived | Published answer snapshot immutable |
| Attempt | eligible → in progress → submitted/expired-finalized → graded | Server time; idempotent submit; no answer key leakage |
| Assignment | draft → submitted → graded → released; resubmit if allowed | Revision, rubric, receipt |
| Grade | draft → moderated → released → corrected version | Not visible before release; preserve reason/history |
| Order | quoted → pending → confirmed/failed/expired → refunded/partial/disputed | Verified provider event; exact currency/amount |
| Invoice | draft → issued → partially paid/paid/void/overdue | Ledger authoritative; no mutable browser-paid flag |
| Notification | queued → sent/failed → retry/dead letter, read separate | Recipient permission revalidated before delivery |
| Support | open → assigned → investigating → resolved → closed/reopened | Scope and audit; safety escalation |
| Export | requested → authorized → running → ready/failed/expired | Minimized, scoped, time-limited access |

Transitions enforced server-side; actors and allowed transitions explicitly specified in domain implementation, no arbitrary status strings. Use optimistic concurrency or locked transactions. Every committed event has schema version and dedupe id. Failed transactions emit no downstream success; retryable job failures have visible operational status.

## Event choreography
| Event | Producer | Consumers / downstream outcome |
|---|---|---|
| membership.changed / role.changed | Admin/identity | Access invalidation, audit |
| enrollment.activated / ended | Enrollment | Student navigation, teacher roster, parent current-batch projection |
| teacher.assigned / revoked | Admin | Teacher queue/authorization |
| guardian.verified / revoked | Admin | Parent projection authorization/cache/delivery |
| curriculum.published | Teacher/admin | Student manifest, optional announcement |
| session.published / rescheduled / canceled | Teacher/admin | Calendars, notices, attendance eligibility |
| progress.recorded | Student learning | Own resume, authorized analytics projection |
| attendance.recorded / corrected | Teacher/admin | Own and guardian summaries; admin oversight |
| assessment.published | Teacher/admin | Student eligibility and deadlines |
| assessment.submitted / assignment.submitted | Learner | Teacher grading queue |
| grade.released / corrected | Authorized grading | Learner results, permitted parent summary, reports |
| order.settled / refunded | Verified commerce | Ledger, entitlement, receipt, finance |
| discussion.reported / support.created | Scoped user | Authorized case queue |
| content.revoked / entitlement.ended | Owner/domain | Deny future views and remove sensitive caches |
Each event contains references, not a private full-record payload. Outbox consumer rechecks authorization when delivering and handles replay, duplicates, failure, ordering/revision and redaction. Notifications do not expose sensitive grades in lock-screen/email previews by default.

## Testing matrix (target)
| Suite | Minimum acceptance coverage |
|---|---|
| Unit | State transitions, pricing arithmetic, time boundaries, grade calculation, policy predicates, permissions, reducer/state |
| DB/contract | Tenant A/B, mixed-role user, disabled member, unassigned staff, child link revoke, row-level filtering, immutable snapshots, concurrent writes, audit |
| Student E2E | Signup, public/free browse, institutional join, lesson progress, assessment deadline/reconnect, results, assignments, support, checkout demo/live separation |
| Teacher E2E | MFA, assignment, schedule publish, attendance correction, quiz publish, grade release, denied foreign batch |
| Parent E2E | Pending link, verify, multi-child switch, revoke, attendance/report, payer separation and support |
| Admin E2E | Owner/MFA, scoped roles, admission, course/batch, teacher/enrollment, guardian, finance review, audit/export, cross-org denial |
| Cross-OS | Committed enrollment visible across roles, attendance and released result consistent, duplicate payment webhook, revocations impact all projections, event delay/replay |
| Resilience | Provider timeout, failed DB transaction and retry, offline test reconnect, stale edits, job retries/dead letters, partial bulk failure |
| Security | Access direct route/API/search/download/export/realtime, cache separation, secret scanning, negative permission tests, backup encryption and restore validation |
| Accessibility | Keyboard, screen reader, focus order, contrast, zoom, reduced motion, semantic forms, non-color statuses; manual and automated review |
| Performance | Measured p50/p95 page/action latencies, throughput, load, DB query plans, mobile responsiveness, error rates, heavy utility lazy loading; set agreed budgets in N |
| Deployment | Reproducible build and lock, migrations/staging smoke, environment separation, rollback and restore runbook, real role UAT, monitored controlled rollout |

## Release acceptance
Part H evidence: 31 Node tests, 16 Vitest, 5 selected browser regressions, 15 local public routes, TypeScript and production/Cloudflare builds passed; public trust pages and unauthenticated redirect live confirmed. These are baseline evidence, not the tests above. Do not mark new target modules complete without code, database authorization verification, successful build, scoped role workflow, deployed version evidence and documented limitations. No production modifications are authorized by this architecture alone. 
