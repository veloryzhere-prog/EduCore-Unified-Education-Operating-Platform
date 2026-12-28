# EduCore Student OS delivery — Phases 0–4

Updated: 29 December 2026  
Branch: `main`

This document records the student-facing OS work through P4. The implementation retains EduCore's existing learner shell and role-separated staff, guardian and administrator workspaces.

## Phase mapping

The repository's earlier delivery register explicitly described P0–P2. It did not assign numeric names to the remaining two student navigation groups. For this delivery, P3 maps to **Ask & Connect** and P4 maps to **More**, the two remaining groups in the student information architecture. This mapping makes the scope explicit rather than claiming an existing phase specification that was not present.

## P0 — Audit and design foundation

- Established the student visual baseline, spacing, typography, interaction states and reduced-motion treatment.
- Reorganised the learner shell and retained separate staff, parent and administrator shells.
- Added route loading and regression coverage.

## P1 — Student learning journey

- Split the Overview, Study Planner, My Courses, course discovery, class schedule and academic calendar into distinct student destinations.
- Added account-scoped profile and progress surfaces and kept private notes separate from published resources.
- Documented local/demo functionality and account-record boundaries.

## P2 — Practice and assessments

- Added the Practice & Revision Center, Question Bank workflows, flashcards, formula sheets, revision tools and Test History.
- Refined CBT state while keeping exam answers, submissions and published result reads server-authoritative.
- Local sample practice, learned state, bookmarks and revision content are not represented as institution-issued or publisher-synced data.

## P3 — Ask & Connect

### Delivered
- Added a dedicated `/ask` hub that connects My Doubts, Student Community, Study Assistant, Announcements, Notifications, Events, Mentorship, Help Centre and eligible Academic Records & Support.
- Displays the latest institution announcements returned for the signed-in learner's active, permitted memberships.
- Shows account-scoped upcoming class notifications and the existing notification preference controls through the Notifications destination.
- Links eligible learners to the existing institution records/support workspace, where support tickets are opened through the authenticated service and staff resolution is permission- and MFA-gated.
- Makes source and service provenance visible on the hub so local tools are not confused with institution services.

### Capability boundaries
- Signed-in learners with active institution enrolments now use the native batch-scoped discussion board for Community and My Doubts. My Doubts filters to threads authored by the signed-in learner. Replies, posting and teacher/admin locking use the existing authenticated service and RLS. Signed-out visitors retain the local sample preview; signed-in accounts with no active course receive an enrolment-required state.
- Study Assistant is EduCore lesson-library search, not an LLM chat service.
- Event registration and mentorship planning are sample/local preview workflows, not real event bookings or mentor appointments.
- Institution announcements are published, account-scoped records; they are distinct from local preview notices.

## P4 — More

### Delivered
- Added a dedicated `/more` hub for Learning Progress, Performance, Achievements, Certificates, Academic Calendar, Digital Library, My Notes, Saved Questions, Downloads, Profile, Preferences, Account Security, Orders, Explore Courses and Test History.
- Learning summary metrics are sourced from the signed-in user's available account records; unavailable data is shown as unavailable rather than estimated.
- Provides a conditional route to other workspaces only when role links are returned for an active institution membership.
- Extended the student sidebar into four expandable groups—Learn, Practice, Ask & Connect, and More—with a dedicated Dashboard entry. The current group opens for the route, and the Dashboard defaults to Learn.
- Updated the mobile navigation dock to the five principal destinations: Home, Learn, Practice, Ask and More.
- P2 practice destinations now select their exact item within the Practice group.

### Capability boundaries
- Performance, achievements, saved questions, learned flashcards and private notes retain their existing browser-local scope where applicable; no cross-device sync is claimed.
- Certificates remain clearly labelled as demo learning records unless a real institution-issued certificate is returned by the platform. No accreditation is implied.
- Order previews and simulated checkout records are not invoices or proof of payment.
- Institution-linked courses, lesson progress, tasks, profile and published academic records remain tied to the authenticated account and institution access controls.

## Verification and deployment boundary

The source and browser verification for this delivery is recorded in the GitHub Actions run linked from the final implementation commit. QA preview routes are guarded by the explicit CI environment flag; regular production routes retain their access checks.

A green preview/build workflow does not constitute a Cloudflare production deployment or a live authenticated audit using an institution's learner account. No new database schema or project secrets are assumed by this delivery. Publisher feeds, shared discussion delivery, generative AI tutoring, real event/mentor booking and cross-device private learning sync require their corresponding verified service configuration and data model.

## P4 personal notebook sync

The My Notes notebook now includes an account-sync code path backed by `ec_personal_notes`, authenticated server actions and per-user RLS. It merges the browser backup with account notes (using the newest edit), debounces cloud saves and keeps the browser copy when sync is unavailable. It exposes a sync status instead of claiming an upload succeeded.

Apply `supabase/personal-notes.sql` to the **EduCore** project before enabling cross-device sync. Until that migration is applied and the signed-in read is available, My Notes remains in clearly labelled device-only mode. The transaction test is `supabase/tests/personal-notes-transaction.sql`. This repository change does not apply migrations or expose personal notes to institution staff.
