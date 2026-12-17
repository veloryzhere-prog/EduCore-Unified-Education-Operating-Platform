# 03 — Parent OS
[Master index](README.md) · Existing /parent, /parent/progress, /parent/attendance, /parent/fees; verified links and limited progress/attendance projections. Target: guardian support and visibility, never a second student account.

## Navigation and screen inventory
| Area | Screens and purpose |
|---|---|
| Overview | Verified learner selector, today, recent released progress, attendance, actions |
| Children | Linked learner cards, verification state, request link, dispute/revoke request, relationship history |
| Progress | Subject/course completion, released marks, feedback summary, report card, explanations |
| Attendance | Recorded session history, date filters, status definitions, missing records, correction request |
| Schedule | Read-only permitted classes, assessments, deadlines, events, reminders |
| Fees | Authorized invoice list, amount/currency, due date, payment status, receipts, refund requests |
| Communication | Institution notices, teacher contact via approved channel, meetings, support tickets |
| Documents | Approved reports/certificates, download where permitted, privacy settings |
| Personal | Profile, MFA where required, notification preferences, language, accessibility, help |

## End-to-end flow
```mermaid
flowchart TD
 A[Parent signs in] --> B[Select eligible institution]
 B --> C{Active verified guardian link?}
 C -- No --> D[Request institution verification]
 D --> E{Admin verifies relationship outside self-assertion}
 E -- Rejected or incomplete --> F[Pending or safe rejection, support]
 F --> D
 E -- Approved --> G[Linked learner selector]
 C -- Yes --> G
 G --> H[Scoped overview]
 H --> I[Progress and attendance]
 H --> J[Schedule and notices]
 H --> K[Fees and support]
 I --> L{Concern or discrepancy?}
 L -- Yes --> M[Request correction or teacher meeting]
 M --> N[Institution response and resolution]
 L -- No --> H
 J --> H
 K --> O{Verified ledger and payer permission?}
 O -- No --> P[Contact institution, no invented balance]
 O -- Yes --> Q[Invoice, authorized checkout, receipt]
 Q --> H
 G --> R{Link revoked or expired?}
 R -- Yes --> S[Immediate access denied and scoped cache cleared]
 R -- No --> H
```

## Detailed journeys
- Account: sign in independently; select only active institution memberships. A parent may also be a teacher/student but role switch does not grant additional parent scope.
- Linking: request link using institution-approved channel; no searching or guessing children by public email/ID; minimum evidence reference, not public file. Admin verifies externally with appropriate consent/authority, records reason and status (requested/in review/verified/rejected/revoked). Provide neutral empty or disputed state. Never auto-verify on same surname/contact or fee payment. Handle multiple children and multiple guardians independently.
- Report: select child; view only explicitly approved summary and released results, show date window and latest refresh. No raw private teacher notes, student messages, test answers or peer records. Student privacy preferences and legal/policy constraints apply. No ranking or penalizing family.
- Attendance: distinguish present/late/absent/excused versus unmarked; incomplete denominator not falsely interpreted as full attendance; request correction instead of editing attendance. Teacher/admin handle corrections with audit.
- Schedule: read published child timetable and deadlines. Cancellations/rescheduling enter notification preference rules, not duplicate calendar entries.
- Fees: current route truthfully says verified records not configured. Target authorized payer view of invoices, approved payment provider checkout, pending/failed/paid/refund states, receipt and reconciliation. Pay only verified invoice, no local store order as ledger. Parent does not gain academic access by paying, and payment authority does not automatically imply guardian authority.
- Support: open confidential case with scoped child, category, description and consented attachment; route to staff, status updates, correction/resolution and appeal. Staff cannot use unreviewed AI to decide learner outcomes. Contact/meeting scheduling and delivery remain K.
- Revocation: deny future reports at server immediately, invalidate scoped caching and notifications, no longer send child-specific emails; prior lawful export management handled via published retention policy.

## Data and contracts
Guardian link/user/student/org independent of enrollment status, scoped permission, verification event, report projection, attendance projection, released grade summary, invoice/payer scope, support case, notification preference. Parent never queries general roster or assessment answers. All child-specific reads enforce active link and publication rules and authorization on each request. Receive committed attendance/grade/session events only after eligible recipients are resolved; avoid PII in notification banners and third-party channels.

## Acceptance gates
Pending/rejected/expired/revoked link shows no child records. Parent A cannot see Parent B's learner by changing URL or API parameter. Multi-child switch clears prior view; parent sees only released permitted info; no fabricated fee balance or absent status; payment retries reconciled; support case scope restricted; guardian revocation stops deliveries; keyboard and mobile readability; no student password sharing. Existing limited reporting kept functional.
