# EduCore student experience design foundation

Student application pages share the StudyFrame shell and a warm editorial design language: soft ivory surfaces, paper-toned canvas, ink typography, subtle borders and a restrained butter-yellow/honey accent. The public landing page keeps its own visual identity; student pages borrow its generous spacing and polished hierarchy without copying the landing hero.

## Tokens

- Canvas #F7F5EE; surface #FFFEFA; muted surface #F2EFE5
- Ink #24231F; secondary text #77736A; border #E7E1D2
- Accent #E7BE55; soft accent #FBF1CF; deep accent #9B751E
- Positive status uses a distinct green; warnings use amber; critical errors use red.
- Inter Variable remains self-hosted. Use a 4px spacing scale, comfortable touch targets, visible keyboard focus and reduced-motion support.

## Page composition

- Overview: retain the shared StudyFrame shell; lead with one full-width active-batch banner, an 8-tile Batch Offerings grid, and a full-width Upcoming Events list with the next session highlighted. Keep secondary links expandable, with Study Plan and institute announcements as compact lower-page lists. Avoid a second header/sidebar, split next-class hero, duplicate summary cards and decorative analytics widgets.
- Digital library: searchable subject collections, book covers, lesson counts and optional chapter previews.
- CBT exam: distraction-reduced assessment canvas, timer, saved-answer state, question palette and explicit submission confirmation.
- Discussions: browse/read/respond workspace; preview content is labelled local-only and live records remain scoped by organization and batch.

Reuse PageHeading, Surface, Action, ActionLink, EmptyState and PreviewLabel where they fit. Keep Supabase authorization and learner-scoped data intact. Desktop rail and mobile navigation remain usable independently. Run npm run verify, npm run build, npm run cf:build and browser visual checks before release.
