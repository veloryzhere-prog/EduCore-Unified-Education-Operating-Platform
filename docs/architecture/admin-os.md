# 04 — Institute Admin OS
[Master index](README.md) · Existing /admin, /admin/guardians, /admin/attendance, shared /learning and /commerce; owner/admin checks and MFA. Target: unified institution operations, with least-privilege internal modules, not a universal superuser account.

## Navigation and screen inventory
| Area | Screens and responsibilities |
|---|---|
| Command center | Operational tasks, genuine metrics, approval queue, incidents, shortcuts |
| Institution | Organization/campus/profile, academic year, term, programmes, departments, policies |
| Admissions | Leads, application, consent, review, admission, enrollment, transfer/withdrawal |
| People | Students, faculty, staff, guardians, identity validation, member invitations, status |
| Access | Role templates, permission grants, assignments, MFA, access review, membership revocation |
| Academics | Courses, batches, subjects, curriculum, content approval, academic calendar, timetable |
| Teaching operations | Teacher allocation, workload, substitutions, class publishing, attendance correction |
| Assessment | Assessment calendar, approval, accommodations, grading policies, moderation, release, appeals |
| Student success | Attendance, released learning metrics, support cases, intervention handoff, certificates |
| Commerce | Product catalog, admissions register, invoices, discounts, payment reconciliation, refunds, exports |
| Communications | Audience rules, notices, notification templates, delivery log, support queue, moderation |
| Reports | Academic/operations/financial scoped dashboards, export jobs, data definitions and freshness |
| Content/media | Asset library, course publishing, version history, rights metadata, scan/revoke |
| Governance | Guardian verification, privacy requests, retention, access audits, complaints, child safety |
| System | Integration health, settings, feature flags, audit log, backup status, incident runbooks |

## End-to-end flow
```mermaid
flowchart TD
 A[Authorized owner or admin sign-in] --> B[MFA and institution scope]
 B --> C[Configure institution, term and permitted roles]
 C --> D[Approve admissions and verified members]
 D --> E[Create course and batches]
 E --> F[Assign teachers and enroll students]
 F --> G[Verify guardian relationships]
 G --> H[Review curriculum, class and assessment plan]
 H --> I[Publish academic schedule]
 I --> J[Monitor attendance, submissions and grades]
 J --> K[Moderate release and resolve disputes]
 K --> L[Review reporting, finance and communications]
 L --> M[Completion, promotion, transfer or exit]
 M --> N[Archive with retention, audit and access review]
 N --> C
```

## Workflow details and separation of duties
- Institution setup: existing owner setup verified through approved onboarding, not self-grant. Choose campus, term, time zone, settings; verify required module configuration and empty states. Scope all actions to active org. Academic year closes through review, not data deletion.
- Admission: application submitted → review → accept/reject/waitlist with authorized human decision and reason → student membership → enrollment/fee/entitlement as applicable; preserve applicant privacy, consent and correction. Do not automate high-impact decisions based on sensitive attributes. Duplicate checks, waitlist and transfers explicitly handled. Consumer purchase does not silently create institutional role.
- People and roles: invite and validate member, role grant under delegated permission, teacher assignment scoped by batch, revoke membership, review effective permissions. Owner transfer needs explicit protected approval; no last-owner removal. Ordinary academic admins have no automatic access to financial secrets or platform-wide data. Audit before/after minimal fields.
- Academic operations: draft catalog/course/batch, dates and capacity, curriculum, assigned teachers, timetable conflict resolution, approve publications, archive batch with historical records and permitted access. Support replacements and handover.
- Guardian: verify external evidence/authority, approve with reason, reject safely, revoke immediately. Multiple valid relationships allowed independently. Access restricted to child and permitted projection, no raw verification artifacts revealed.
- Assessments: review settings and release policy, moderation/appeal escalation, accommodations by authorized staff, versioned grade correction. Never enter another student's exam or make fabricated grades. Marking and release rights can be distinct. Staff oversight should be minimized.
- Attendance: review unmarked sessions versus absence, correct record with reason and history; handle canceled sessions and withdrawn enrollment. Metrics reflect actual recorded observations, not implied complete attendance.
- Finance (Part I): set catalog/prices/tax configuration after appropriate review, invoice, trusted payment reconciliation, discount authorization, refund approval, ledger adjustment with compensating entries, entitlement release/revoke policy, exports. No direct mutable "paid" toggle based on browser data, no raw card secrets. Distinguish demo store and real ledger. Separate financial authority, high-risk approval, idempotence and provider event audit.
- Communications (K): recipient preview, permissions and delivery preferences, scheduled announcements, failure/retry, support queue, escalation and resolution; private student data excluded from generic campaigns; moderation records restricted.
- Reports: role-scoped aggregate and authorized drilldown; date/window, denominator, pagination; no fake charts, exports with reason/scope expiration and audit. Student raw records only when necessary. Tenant isolation tested for dashboard, search, CSV, notifications and media.
- Governance/system (L–N): security review, backup restore and monitoring, data subject requests, retention/archive, incident response, feature flag and provider config review. Secrets are environment-scoped and masked; admin cannot read raw secrets. Platform operator tooling separate from institute admin; access support approval and audit required.

## Data and contracts
Organization/campus/year, membership/roles, invitations, courses, batches, teaching assignments, enrollment, guardian link, curriculum, sessions, assessment/release, attendance, invoice and accounting events, entitlement, communications, moderation, support, export job, role/audit event, job state and feature config. All sensitive mutations validate org, capability, MFA and target; emit committed events. Bulk actions preview exact scope, report per-row successes/errors and retry safely; no silent partial success.

## Acceptance gates
Admin from org A cannot read/change org B; scope enforced in export and relation joins; MFA failure denied; cannot self-escalate, grant unowned permissions or erase last owner; revoke access immediately; enrollment and assignment idempotence; guardian scope independent; audit immutable to ordinary users; no arbitrary grade or payment mutation; finance permissions separate; bulk actions clear error/report; backup/restore and incident drill; keyboard table and mobile workflows. Existing implementation retained; enhanced modules remain staged for I–N.
