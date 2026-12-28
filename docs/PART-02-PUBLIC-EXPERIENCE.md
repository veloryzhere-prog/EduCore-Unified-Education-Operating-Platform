# EduCore Part 02 — Public editorial experience

Part 02 extends Part 01's route foundation to an original EduCore public identity. The home page, signed-out course and batch catalogues, and their detail screens share a public navigation and footer. The existing signed-in student and institution shells are preserved.

## Implementation

- Original generated illustration stored locally as optimized WebP (no external stock image requests on home); warm paper, coral, lilac, yellow and ink palette. Reference contributes broad style direction, not layout or artwork replication.
- Responsive header with course categories, sign-in, account registration, protected Study Store and keyboard-friendly mobile disclosure.
- Direct homepage search routes to the real course catalogue. Real published Supabase records drive the course spotlight; goal filters, paginated cards and empty/unavailable states never invent inventory or metrics.
- Distinct exam pathways, manually operated learning feature showcase, and account sign-in using the existing password, captcha, and server action flow.
- Public course/batch frame uses the existing auth gate and retains the original published queries, admission workflow, and payment/eligibility checks. Clear search removes the query while retaining the selected learning goal.
- Scoped responsive CSS; explicit reduced-motion and focus styles. No database migrations, roles, payment configuration, or provider secrets changed.

## Verification

Source tests cover data boundaries, disclosure controls, scoped CSS and public discovery. Playwright coverage includes real search parameters, protected destinations, keyboard login, manual showcase navigation, mobile menu and viewport widths from 320px to 1440px. Full CI, TypeScript, actual browser tests and Cloudflare deployment evidence remain release gates. Staging institution QA and dependency audit remain separate work.
