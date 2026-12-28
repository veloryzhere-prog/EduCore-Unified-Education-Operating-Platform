# EduCore Part 01 — Unified navigation, identity and academic foundation

The existing platform is preserved. This change fixes the conflict between legacy redirects and dedicated practice pages, unifies authentication interception, restores public browsing of published catalogues, makes mobile selection accessible, separates published and personal notes, corrects the store link, and provides a role-aware workspace selector. It does not grant roles or modify RLS. Public browsing remains limited to published course/batch listings; protected classroom, admissions, exams, personal tools and account data still require authentication and their existing authorization rules.

## UI direction for future parts

Use an original EduCore visual language inspired by the user's saved reference: large friendly rounded typography, generous light space, warm coral actions, lilac/yellow accents, expressive original educational illustrations, thin ink borders, editorial course cards, clear category filters, and restrained motion. Keep EduCore branding, original illustration compositions, verified content and genuine metrics. Do not recreate a branded reference interface or copy its artwork, layout pixel-for-pixel, testimonials or figures. Design target is a direction, not a live UI. The private Engineering HQ contains the reference record.

## Acceptance gates

- Direct visitor catalogue routes and signed-in destination URLs must pass browser tests on an approved staging build.
- Practice, DPP and distinct revision pages remain reachable; labels disclose browser-local sample functionality until real data exists.
- Explicit auth destinations and query strings are retained; account access and privileged MFA are checked by server logic. Confirm current production login/recovery/provider settings with the authorized owner; do not disable identity confirmation.
- A real institution owner must be verified and explicitly approved before membership provisioning. Use fictional staging users and data to validate one course/batch/enrollment/published lesson and role switching. Do not create production student data or grant administrator roles automatically.
- Run npm ci, npm run verify, npm run test:unit, npm run build, npm run cf:build and npm run test:browser against the final commit. Review all CI evidence before deployment.
- Keep separate database and design stabilization work aligned with their own review gates.
