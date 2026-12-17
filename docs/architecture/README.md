# EduCore — Four-OS master architecture
**Version 1.0 · 17 December 2026 · Blueprint, not a release claim**

## Design decision
One unified education platform, four purpose-built operating environments. Separate role navigation, dashboards, task queues and permissions; shared identity, institution tenancy, academic records, content, communication and commerce. No copying student records between OSes. Retain Parts A–H and freeze Parts I–N in the backlog; this design pass does not begin I–N, modify existing application behavior, change database access, create accounts or deploy new runtime features.

## Read the complete system
1. [Platform architecture](platform.md) — context, infrastructure, domain model, authorization and integration contracts.
2. [Student OS](student-os.md) — discovery through study, exams, progress and completion.
3. [Teacher OS](teacher-os.md) — planning, teaching, attendance, marking and interventions.
4. [Parent OS](parent-os.md) — relationship verification, oversight, communication and fees.
5. [Institute Admin OS](admin-os.md) — institutional operations, governance and financial controls.
6. [Cross-OS workflows and acceptance](cross-os.md) — lifecycle sequence diagrams, states, resilience, testing.
7. [Preserved Parts I–N](roadmap-i-n.md) — unchanged launch roadmap and dependencies.

## Four-OS overview
```mermaid
flowchart TD
 P["Public discovery: courses, batches, store, trust"] --> A["Shared identity and sign-in"]
 A --> R{"Authorized workspace and organization"}
 R --> S["Student OS: Learn and practice"]
 R --> T["Teacher OS: Teach and assess"]
 R --> G["Parent OS: Support linked learners"]
 R --> I["Institute Admin OS: Operate and govern"]
 S --> X["Shared academic domain services"]
 T --> X
 G --> X
 I --> X
 X --> D["Authoritative institution-scoped records"]
 X --> Y["Shared content, notifications and commerce services"]
 D --> Z["Role-filtered dashboards and reports"]
 Z --> S
 Z --> T
 Z --> G
 Z --> I
```

## Baseline evidence
Repository baseline `86eb95928f049429c8a1c11f17b0e8ff0f1ec656`. Current application is Next.js 16/React 19/TypeScript, OpenNext on Cloudflare, Supabase SSR/auth/Postgres. Verified sources: package.json; src/app/home/page.tsx (StudentHome); src/app/workspaces/page.tsx (live-data feature flag or /home); src/app/teacher/page.tsx; src/app/teacher/[section]/page.tsx; src/app/parent/page.tsx; src/components/academic/parent-workspace.tsx; src/app/admin/page.tsx; src/lib/access.ts; src/lib/institute-access.ts; docs/PROGRESS.md. Existing academic cores include learning, classes, assessments, discussions, whiteboards, attendance, calendar, enrollment and academic commerce. Existing parent is limited to verified linked learners and aggregate progress/attendance; fee ledger absent. Institutional memberships and roles are checked; staff operations require existing MFA rules. Store orders are demo, not payments. Existing G/H tests and builds passed; authenticated production role workflows and formal readiness remain unverified.

## Vocabulary and implementation rules
- **Existing** = observed source or prior verified implementation, not feature completeness.
- **Target** = architecture planned here, not a deployed capability.
- **Gate** = prerequisite or acceptance condition; no fake data, fake payments or fabricated metrics.
- All proposed route names and logical data entities are contracts to reconcile with existing code in implementation; never silently rename working routes or add duplicate tables.
- Public and personal consumer learning remain distinct from institutional enrollment. A learner can have both, but switching does not inherit permissions.
- Adopt internally consistent original UI with role-specific navigation, accessibility and mobile layout. Do not replicate proprietary interfaces.
- Every OS has contextual help, notifications, account/security, role/org switcher, search limited to accessible records, task state, loading/empty/error/permission states, and audit coverage for sensitive mutations.
