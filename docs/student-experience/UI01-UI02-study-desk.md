# UI01–UI02 — Study Desk recreation

Visual direction: original EduCore compositions inspired by playful ink outlines, round geometry, lavender, canary, blue and mint in the two supplied references. Reuse EduCore's already-owned learning illustration; draw new resource graphics with original shapes and existing icon library. Public landing body, public catalogue presentation, provider settings, schema, RLS and authentication actions remain unchanged. The landing authentication modal is the agreed exception.

## Delivery
- UI01: scoped shared visual language, sidebar and mobile dock, real announcement slot, content-only skeleton with dashboard geometry, standalone sign-in/registration/recovery and landing dialog, class onboarding and profile edit styling.
- UI02: new dashboard, Learn hub, My Batches, authenticated course catalogue and library compositions. Class-scoped Free Resource remains zero-cost and uses the existing secure enrollment, section browsing, filtering and bookmark forms. Existing lecture, course detail, planner, notebook, timetable and authenticated curriculum views get the new style; note editor gains a separate mobile list/editor transition. Existing action contracts and authored material preserved.
- Other primary routes inherit the scoped shell and semantic colors, but page-specific Practice, Ask & Connect and More recreation belongs to UI03–UI05. Not a claim that all 50 pages have been rewritten.
- No demo lesson array in the new Learn hub. No fake scores, teachers, announcements, course access or paid actions.

## Qualification
21 targeted Node contract and source tests passed in the available partial workspace (D01, D02, D004, D008 and UI01–02). The full repo and dependencies are not materialized locally; a complete TypeScript/build/browser run needs repository CI. Real authenticated visual acceptance, provider end-to-end flows, and verified production deployment are separate gates; do not represent them as complete until evidence exists.
