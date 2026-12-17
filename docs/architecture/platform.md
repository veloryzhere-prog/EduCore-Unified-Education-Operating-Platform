# Shared platform and technical architecture
[Master index](README.md) · Target design unless marked Existing

## Logical layers
```mermaid
flowchart TB
 subgraph Experiences
  S[Student shell]
  T[Teacher shell]
  P[Parent shell]
  A[Institute admin shell]
  W[Public site and store]
 end
 subgraph Edge["Cloudflare / OpenNext"]
  N[Next.js App Router and React]
  B[Server actions and route handlers]
  M[Identity and workspace context]
 end
 subgraph Services["Domain modules in one application"]
  E[Enrollment and curriculum]
  C[Classes and attendance]
  Q[Assessments and gradebook]
  R[Reports and guardian links]
  F[Commerce and entitlements]
  L[Content and media]
  N2[Communications and support]
  U[Audit and administration]
 end
 subgraph Data["Supabase"]
  AU[Auth and MFA]
  DB[(Postgres: authoritative records + RLS)]
  ST[(Private storage and signed access)]
  O[(Transactional outbox and job state)]
 end
 subgraph Integrations["Optional providers; activate only after acceptance"]
  PAY[Payments]
  VID[Video and live classes]
  MSG[Email and push]
  OBS[Monitoring and backups]
 end
 S --> N
 T --> N
 P --> N
 A --> N
 W --> N
 N --> M --> B
 M --> AU
 B --> E & C & Q & R & F & L & N2 & U
 E & C & Q & R & F & U --> DB
 L --> ST
 F --> PAY
 C --> VID
 N2 --> MSG
 DB --> O --> N2
 O --> OBS
```

### Deployment and boundaries
Existing Next.js App Router/React/TypeScript, Cloudflare Worker via OpenNext, Supabase Auth, DB and RLS. Keep a modular monolith initially: independent domain contracts, no four separate deployments/databases, no unnecessary microservices. Split only measured bottlenecks. Browser receives scoped views and minimal DTOs; secret keys, payment verification and cross-tenant admin maintenance remain server-side. Private media uses expiring authorization; public catalog/media can be cached. Role-specific records never enter public cache or search index. Existing routes remain usable; each shell delegates to shared engines. Future background events require durable storage, retries, dead-letter handling and operational ownership; do not rely on fire-and-forget requests.
Provider adapters: payment, video/live room, email/push, storage, optional AI (no sensitive student information sent without proper approval). SDK presence is not proof of working integration. Choose providers and confirm cost/terms/config in Parts I–N.

## Access-control pipeline
```mermaid
flowchart TD
 X[Request] --> V{Valid session?}
 V -- No --> U[Sign in or public access only]
 V -- Yes --> M{Active membership or consumer context?}
 M -- No --> Z[No institutional workspace]
 M -- Yes --> R{Role grants requested action?}
 R -- No --> D[403 or safe not found]
 R -- Yes --> A{Required MFA satisfied?}
 A -- No --> B[Security challenge]
 A -- Yes --> O{Resource belongs to active organization?}
 O -- No --> D
 O -- Yes --> S{Enrollment, assignment, guardian scope or delegated permission?}
 S -- No --> D
 S -- Yes --> Q[Domain validation and database policy]
 Q --> T{Commit succeeds?}
 T -- No --> E[Safe error, no partial record]
 T -- Yes --> W[Scoped result and audit/outbox if needed]
```
Existing access helpers validate auth, active org membership, roles and assurance; do not trust URL query parameters, client flags or nav hiding. Every mutation and read must recheck resource-level scope in service and database. On role or guardian revocation, deny next request, invalidate scoped caches, close sensitive realtime subscriptions. MFA for owner/admin and staff according to existing policy; target step-up for highly sensitive actions. Avoid privilege escalation via role combinations; separate platform support operations from tenant administration, with approved, time-limited, audited support access if ever introduced. No unaudited impersonation. Default deny, explicit permission/action grants, prevent last-owner accidental removal, review changes.

## Representative permission matrix
| Operation | Student | Teacher | Parent | Institute admin |
|---|---|---|---|---|
| View public catalog | Public | Public | Public | Public |
| View private lesson | Own active entitlement | Assigned batch | No by default | Scoped oversight |
| Record own learning progress | Own | No | No | No impersonation |
| Publish curriculum/session | No | Assigned and permitted | No | Scoped approval |
| Mark attendance | No | Assigned, eligible roster | No | Scoped correction |
| Sit test/submit | Own eligible attempt | No | No | No |
| Grade/release | View own released result | Assigned, authorized | View released summary only | Scoped review |
| View child's report | Own report | Assigned learners, need-to-know | Verified active link | Scoped |
| Verify guardian | Request only | No | Request own link | Authorized, evidence-based |
| Fees/purchase | Own authorized checkout | No | Verified payer scope | Finance permission, separate from role admin |
| Roles/ownership | No | No | No | Delegated admin/owner; step-up |
| Export | Own permitted | Assigned, minimized | Linked report only | Purpose-limited and auditable |
| Audit records | Own support history | Own task receipts | Own support history | Scope + audit permission |

## Logical information model (proposed additions reconciled against existing ec_* schema)
```mermaid
erDiagram
 USER ||--o{ MEMBERSHIP : joins
 ORGANIZATION ||--o{ MEMBERSHIP : scopes
 MEMBERSHIP ||--o{ ROLE_GRANT : permits
 ORGANIZATION ||--o{ COURSE : offers
 COURSE ||--o{ BATCH : runs
 BATCH ||--o{ ENROLLMENT : enrolls
 USER ||--o{ ENROLLMENT : learns
 BATCH ||--o{ TEACHER_ASSIGNMENT : staffed
 USER ||--o{ TEACHER_ASSIGNMENT : teaches
 BATCH ||--o{ SESSION : schedules
 SESSION ||--o{ ATTENDANCE : records
 ENROLLMENT ||--o{ ATTENDANCE : owns
 COURSE ||--o{ CONTENT_VERSION : publishes
 ENROLLMENT ||--o{ PROGRESS : records
 BATCH ||--o{ ASSESSMENT : assigns
 ASSESSMENT ||--o{ ATTEMPT : receives
 ENROLLMENT ||--o{ ATTEMPT : submits
 ATTEMPT ||--o{ GRADE_EVENT : grades
 USER ||--o{ GUARDIAN_LINK : guardian
 ENROLLMENT ||--o{ ENTITLEMENT : permits
 ORGANIZATION ||--o{ INVOICE : issues
 INVOICE ||--o{ PAYMENT_EVENT : reconciles
 ORGANIZATION ||--o{ AUDIT_EVENT : records
 ORGANIZATION ||--o{ OUTBOX_EVENT : emits
```
Guardian link additionally references learner and org; one guardian may link multiple learners, and a learner may have multiple independently verified guardians. Every relationship between scoped records must enforce matching org identifiers using constraints/validated writes. Consumer entitlements use explicit platform context, not a fabricated organization. Supporting entities: academic year/term, subject/topic, curriculum unit, revision, content asset, assessment item/snapshot, answer, assignment/submission, rubric, feedback, timetable, conflict, announcement, discussion, moderated report, message/thread, notification preference/delivery, support ticket, accommodation, consent/verification reference, price/discount/order/refund/ledger, reconciliation, export job, audit, retention class. No raw card data, full authentication secrets or sensitive answer keys in public views. Version grades/content; money exact minor units + currency; timestamps UTC, localized display and explicit deadlines. Distinguish missing data from zero, unmarked from absent, draft from released, demo from live.

## API contract conventions
Existing pages and server actions stay in place; proposed HTTP paths are illustrative, not endpoints already deployed. Use stable ids, validation schemas, server-derived actor/org, pagination and filters, version/expected revision for edits, idempotency for irreversible actions. Responses: data or actionable error with code, correlation ID; never expose stack traces. Shared services:
- Identity: resolve workspace, MFA, session revocation, role changes.
- Catalog/enrollment: publish/unpublish, grant/revoke entitlement, enroll/transfer/exit.
- Learning: content manifest, authorized asset, progress checkpoint, resume.
- Classes: schedule/publish/cancel, membership-scoped join, attendance record/correction.
- Assessment: immutable published version, start, save response, submit, finalize, grade, moderate, release, appeal.
- Guardian: request, verify, revoke, filtered report projection.
- Commerce: quote, order, trusted payment event, reconciliation, refund and entitlement adjustments.
- Communications: permitted audience resolution, moderated discussion, delivery, read state, support escalation.
- Admin: approve, audit, export, review, retention/deletion requests, operational health.
- Events: envelope event_id, type, org_id or consumer context, subject id, revision, occurred_at, actor/reference, correlation_id, schema_version. Minimize payload; no grades or private data in notification preview. Transactional outbox then consumer dedupe, retries and dead letter. Example events in cross-OS doc.

## UI system
Shared typography, spacing, tokens, accessible inputs, menus, tables, tabs, alerts, status chips and icons; role-specific information density. Student: learning-first cards/resume/low distraction. Teacher: agenda, editor and work queue. Parent: readable verified-child summaries and actions. Admin: searchable tables, filters, bulk previews and confirmations. Desktop sidebar/work area, mobile compact nav, keyboard focus, accessible dialogs, reduced motion, not dependent on hover or color; use real content. Never load a large dashboard graph/editor until needed. Search and exports must apply the same authorization as direct records. All views need loading, empty, offline/retry, error, forbidden and stale-data states.

## Operational gates (Parts L–N)
Security review and dependency scanning; backup/restore drill; privacy and retention review; rate controls; availability/latency/error/freshness dashboards by domain; correlation IDs without PII; incident handbook and rollback. Stage migrations in backward-compatible expand/migrate/contract sequence with staging data; restore test before destructive migration. Define measured performance and accessibility targets before acceptance rather than claim them now. Separate test credentials/data and live provider mode. Validate real signed-in roles and cross-org negative tests. 
