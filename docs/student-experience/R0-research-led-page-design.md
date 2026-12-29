# EduCore — research-led student experience recreation
VÉLORYZ Studio | 29 Dec 2026 | R0 Design Research | Design specification, not an implementation claim

## Decision and scope
The initial brief was a complete redesign of the student app, not D009 maintenance or incremental repainting. All 50 primary families in the repository's route-inventory.json are covered below. Keep the public landing page's composition, artwork and brand unchanged; only authentication controls are an agreed exception. Rebuild the presentation layer from blank compositions, while retaining real routes, backend contracts, accounts, authorization, student records and infrastructure. Do not strip secure actions, migrations, RLS, integrations or historical data. No demo lessons, dummy teachers, fictitious scores, testimonials or announcements. Existing D01 Figma foundation is useful, not a finished set of screens. Full authenticated visual review, actual high-fidelity frames and usability studies remain to be done.

## Research findings and design implications
Desk research of official product documentation, not a claim of access to or testing each product's logged-in screens. Study transferable interaction patterns; do not copy designs or artwork. The supplied Learnify image is a mood reference: warm white, bold rounded typography, coral controls, lilac/yellow accents, dynamic illustration. EduCore will have distinct compositions, signature assets and its own brand.
- [Khan Academy student dashboard](https://support.khanacademy.org/hc/en-us/articles/46935588089997-How-do-I-use-the-student-dashboard-in-Khan-Academy): class context, prioritized learning tasks and progress. Adopt one actionable next step and a real class scope, not vanity tiles.
- [Khan Academy course and unit mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery): course-to-unit breakdown and skill feedback. Use real topic progress and meaningful review links.
- [Canvas dashboard to-do](https://community.instructure.com/da/instructure/kb/articles/662818-how-do-i-use-the-to-do-list-and-sidebar-in-the-dashboard-as-a-student): clear upcoming work listed beside courses. Separate deadlines from discovery and avoid duplicated widgets.
- [Google Classroom classwork](https://support.google.com/edu/classroom/answer/6020284?hl=en): topic groups and upcoming/missing work. Use collapsible chapter structures and explicit status on assignments.
- [Physics Wallah NCERT resources](https://www.pw.live/school-prep/exams/concepts-ncert-solutions): Indian class/subject/chapter structure. Use this information hierarchy in the zero-price resource batch, not their interface or content.
- [Moodle quiz flow](https://docs.moodle.org/30/en/Using_Quiz): flagged questions, navigation and pre-submission check. Use a dedicated exam experience, distinct from casual practice.
- [Quizlet flashcards](https://help.quizlet.com/hc/en-us/articles/360030988091-Studying-with-Flashcards): reveal, review and known/still-learning separation. Keep recall controls simple.
- [YouTube chapters](https://support.google.com/youtube/answer/9884579?x=0) and [transcripts](https://support.google.com/youtube/answer/15930243?hl=en-GBr7): timestamped media navigation when metadata exists. Use accessible transcripts and lecture outline only where present.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): contrast, keyboard access, target size and focus management inform the acceptance checklist.
Mobbin screen search was blocked by a paid-plan requirement; no Mobbin screen screenshots were reviewed. Findings above are public documentation-based. Proposed layouts below are original recommendations, not empirically validated rankings.

## Art direction — "The Study Desk"
An editorial learning environment: playful but not childish; paper-like neutral backgrounds, ink outline geometry, expressive illustrations and strong hierarchy. Let big visuals live on home, catalogue, first-use and learning discovery surfaces, not in dense question/test/reading workspaces. No large generic gradient, glass panel, repeated 3-column generic dashboard, decorative eyebrow labels or artificial statistics.
- Retain D01 semantic tokens, Inter variable body baseline and design library. Proposed expressive heading candidate: Plus Jakarta Sans (validate license, contrast, size and loading before adopting); no new typography dependency until proof. Use 32–42px desktop headings, 26–32px mobile, 16px body and readable 14px metadata. Final values align shared tokens.
- Suggested art palette (not replacements for existing tokens): warm paper #FAF8F2, deep ink #1C2220, dark terracotta #B43D2A for action with white text after contrast verification, coral #F16548 as decorative highlight, lilac #DDD3F5, honey #F4D46B and mint #D5E7D9. Dark ink text on pastels. Preserve semantic success/error/focus roles independent of decorative colors.
- Original illustration collection: folded paper subject map, stack of textbooks, pencil and atom, geometry tools, open notebook, speech bubbles, calendar and achievement emblem. Each with unique composition, inclusive figures where needed, coherent outline and limited palette; use original assets, not traced reference characters. Decorative artwork hidden from screen readers; useful artwork gets alt text. Asset variants for card, full hero and compact illustration.
- Desktop 1440 reference: 248px sidebar, up to 1280px content max, 12-column grid, 24–32px outer gutters. Tablet compressed navigation and 8-column grid. Mobile 390/360/320 reference: 4-column grid, 16px gutter, 44px preferred control hit areas. No horizontal overflow. Use collapsed filters, sheet panels and progressive detail instead of shrinking desktop.
- Shared radii approximately 12 controls, 18 cards, 26 large hero; thin ink/neutral borders, restrained depth. Motion 160–280ms for entrance, filter/accordion, feedback; respect reduced motion. Never animate timers in a distracting way. Focus on no jank, stable content and no layout shift.

## Navigation / shell / skeleton
Five destinations: Home / Learn / Practice / Ask & Connect / More. Desktop sidebar groups core routes with current group expanded; mobile five-item bottom dock, nested navigation in section pages, sticky header with class and relevant utilities. Search only if actual index exists. Announcements at very top, priority and valid audience based; meaningful link, dismiss rules, accessible status, no blocking academic focus mode except critical institutional notice. Persistent real shell, not repeated loaders per page. Breadcrumbs for depth (batch, subject, chapter), back preserves query, scroll and focus. Class selector is preference, never a permission. Keep secure routes and aliases.
Skeletons mirror final slot sizes: dashboard hero and agenda, catalogue cover/text rows, reader toolbar and outline, discussion inbox/thread, report chart area, profile sections. Reset loading region when route changes; no fake interactive controls, shimmer respects reduced motion, error retry and permission-denied distinct from empty. On slow networks show explicit retry after failure, not infinite loading. Prevent layout shift and avoid revealing protected data.
 
## Critical flows — detailed compositions
1. Landing auth: retain public page visual. Sign-in dialog with email or linked phone identifier and password, Google option, recovery, verified status and errors. Registration asks full name, email, mobile (when configured verification is available; otherwise optional with clear later linking), password and confirmation; Google requests only necessary scoped profile info (phone often unavailable via basic Google identity; do not promise or require it). Existing provider verification and MFA intact; no silent identity merges. Show state for unavailable OAuth/SMS. Return to intended route after authorization.
2. First-run onboarding: after verified student login, show accessible full-screen/dialog flow; class selection as 2-column grade cards on mobile, optional supported board/stream/learning preferences, summary and Continue. Progress step labels only when multiple steps; preserve existing user preferences and roles. Save choice securely; home and resources use class context. Class changes via profile, refresh class-scoped pages, preserve all previous enrollment and history; don't change role/entitlement. Users with no chosen class see guided choice, not a broken dashboard.
3. Free Resource: each supported class has a real zero-price, directly enrollable batch named Free Resource. It belongs at top of My Batches, also discoverable from Home and Learn. Preview includes class, supported sections and ₹0; primary action Enroll free; no checkout/payment, success transitions to Open batch, repeated enroll is idempotent. After access, original illustrated tile grid: Free Notes (notebook), NCERT Solutions (open book), Question Practice (pencil), Formula Sheets (geometry), PYQs (archive), and other actually published sections. Route to class > subject > chapter > resource/exercise using existing batch/resource contracts; no new URL asserted without route evidence. Keep other classes accessible via validated preference, no cross-class leakage; empty section says awaiting published resources. Resource search, breadcrumbs, chapter progress only from real data. PDF/document reader, download and answer availability depend on authorized content. No preloaded demonstration lessons.
4. Learning player: lesson title, batch and subject, content surface with accessible media controls; desktop outline on right or left according to template, mobile outline sheet. Notes/attachments beneath, last-position recovery if supported. Next lesson is real and eligible. Unpublished/retired fallback returns to topic.
5. Exam: instructions > eligibility and explicit start > distraction-free attempt with actual backend time, question index palette (answered, blank, flagged distinguished by text/shape, not color only), question and accessible controls; mobile question drawer and fixed next/back strip; save status visible, submit warning confirms unanswered count, use secure backend timing/availability, recovery from reconnect, result only when released. Result includes real exam score, breakdown and accessible answer review after release; link to mistakes/revision where supported.
6. Help and discussion: contextual doubt from lesson/question where safe, moderated public academic content with reporting; never expose student's phone/email, avoid unnecessary direct messaging for minors, avoid fabricated AI responses. Private mentor/support access according to authorization.
7. Account edits: verified identity fields, class preferences, mobile number verification once configured, notification and accessibility settings; save/cancel, validation, retry, success. Profile distinct from security. 
8. Commerce: do not connect free batch to payment. Existing authorized paid purchase/order flow only; no new payment or production service activation in this research.

## Reusable page archetypes and component contracts
A. Editorial hub (asymmetric priority hero, subject/quick action tiles) — Home/Learn/Practice/Ask. B. Catalogue (filters + illustrated tile or compact list) — batches, courses, resource/lecture/book archives. C. Focus workspace — study, reader, notes, test runner, flashcards. D. Queue & agenda — DPP, schedule, assessments, revision, events, notifications. E. Inbox & discussion — doubts/community/AI. F. Insights & archive — results, performance, reports, records, history. G. Account and help — readable settings/forms/knowledge base. Composition varies by purpose; common components, not identical 50 pages.
Design variants/states: button, link, input/select with label, filter chip, tab, class selector, breadcrumb, resource/subject/batch card, content row, progress label, notice, task row, calendar, media controls, question answer option, question palette, result row/chart with table, permission-aware document viewer, conversation composer, drawer/dialog, empty/error/offline/skeleton, toast. Define semantic naming, spacing, typography and actual interaction outcomes. Core component states include default/hover/focus/pressed/disabled/pending, populated/minimum/long text/no data, permissions/offline/error. Avoid fictitious counts, content and controls disconnected from services.

## Full route design matrix
The following 50 primary families match the repository route inventory exactly. Detail screens are part of each family, not counted as additional top-level routes.

## Home — dashboard (1)

### `/home` — The daily study desk
- **Composition:** Asymmetric 8/4 editorial composition: class and next useful action in a large illustrated panel; right side today/next class; below real enrolled batches, free-resource launchpad and recent activity. Mobile orders next action > tasks > batches > shortcuts.
- **Function, data and states:** Resume real last lesson, or enroll in Free Resource. Task list links to source; no invented progress. New account gets class-aware starter checklist, absent schedule simply says none scheduled.

## Learn — study and resources (9)

### `/learn` — Learning discovery hub
- **Composition:** Large subject tiles with original object illustrations, compact enrolled-batch strip, then resource-type shelf and course catalogue preview. Mobile two-column subject choices and one-column batch cards.
- **Function, data and states:** Choose subject, resume batch or browse classes. Show class-specific published subjects only; no placeholder lesson titles.

### `/my-batches` — Your classroom shelf
- **Composition:** Enrolled/browse tabs; full-width Free Resource batch at top with yellow illustration and actual class badge, other batches as 2–3-column editorial covers with status and progress. Mobile stacks cards.
- **Function, data and states:** Enter enrolled batch; enroll free in one step; paid batch goes through real entitlement route. Distinguish not enrolled from unavailable.

### `/courses` — Course discovery catalogue
- **Composition:** Class/subject filters left, class-aware course cards right with consistent original cover art, title, level, real availability and price. Mobile filter sheet, vertically stacked cards.
- **Function, data and states:** Open course detail; preserve filters across back navigation. No paid marketing claims or fake teachers/reviews. Empty filters offer reset.

### `/study` — Focused learning workspace
- **Composition:** Content-first split: module/chapter rail and large reading/player panel; course context above, next action below. Mobile collapses outline into a sheet and uses a sticky next/resume strip.
- **Function, data and states:** Resume at saved position; lesson detail supports text/media/delivery as present. Missing/retired content gets return route, never a mock lesson.

### `/video-lectures` — Lecture library
- **Composition:** Subject navigation and 16:9 thumbnail grid, with duration/teacher only if supplied. Player detail uses video, outline, notes/captions when available; mobile single-column feed.
- **Function, data and states:** Watch/resume, seek via real timestamps, save progress; handle unavailable or restricted media and absent captions honestly.

### `/classes` — Classroom schedule
- **Composition:** Week/day switch, today timeline and upcoming classes; an upcoming class card displays actual joining window. Desktop agenda and compact calendar; mobile date-strip plus list.
- **Function, data and states:** Join only during authorized access window; view recordings where published. Self-study users see batch discovery and no fake live streams.

### `/library` — Class resource library
- **Composition:** Search-led reading room: resource format chips, subject categories, compact rows with cover/icon, source, file format and permitted actions. Mobile filters in sheet.
- **Function, data and states:** Open reader or permitted download, save; show no results versus no resources distinctly.

### `/my-notes` — Notebook studio
- **Composition:** Left notebook/chapter list, centre editable writing canvas, small toolbar; on mobile list-to-editor navigation instead of split view. Use clean paper feel, not decorative artwork inside text.
- **Function, data and states:** Create/edit/search notes with save indicator; preserve drafts and confirm deletion. If writing is unsupported, show actual read-only state.

### `/learning` — Personal learning journey
- **Composition:** Course progress sections and chronological continuation queue; subject-level summaries with accessible progress labels; mobile list.
- **Function, data and states:** Continue real work, view course/unit; distinguish never started from no data. No duplicated dashboard task widgets.

## Practice — retrieval and exam workflows (14)

### `/practice` — Practice launchpad
- **Composition:** Big three action zones: solve questions, daily practice, revise mistakes; lighter shortcuts for NCERT, PYQ, tests, flashcards. Class/subject selector up top; mobile two-up tiles, then recent real activity.
- **Function, data and states:** Start selected real activity; if no content, navigate to free resource or subject catalogue. Do not generate random sample questions.

### `/question-bank` — Question discovery and solve
- **Composition:** Desktop searchable question list with subject/chapter/difficulty controls and right preview; active solving uses a quiet full-width workspace. Mobile filter drawer and question-by-question flow.
- **Function, data and states:** Select available questions, answer, reveal explanation only when allowed, save or report. Preserve answer state on return.

### `/dpp` — Daily practice agenda
- **Composition:** Date strip, current DPP card, upcoming/completed chronological list and real due status; desktop small subject rail. Mobile today's set first.
- **Function, data and states:** Start/resume DPP, review completed work. Never imply daily content is available if none published.

### `/pyqs` — Previous-year paper archive
- **Composition:** Exam, year, subject filter; paper-list layout with document marks and real exam metadata; subject/chapter browsing where metadata supports it. Mobile accordion years.
- **Function, data and states:** Open authorized paper or practice questions with source/year and actual solutions; no reconstructed official exam content.

### `/mistakes` — Mistake repair notebook
- **Composition:** Small class/chapter summary, list of missed questions with common topic grouping, correction panel and retry entry; mobile swipe-free next/previous controls.
- **Function, data and states:** Retry original permitted question, open explanation, link to topic; newly empty means no recorded mistakes, not mastered.

### `/saved-questions` — Personal question collection
- **Composition:** Search and subject/chapter filters above compact saved-question rows with remove and practice actions. Mobile same rows, one action at a time.
- **Function, data and states:** Open or unsave; use undo for reversible removal. Empty sends to question bank.

### `/formula-sheets` — Formula reference atlas
- **Composition:** Subject tiles, chapter index and typeset formula reading sections with definitions and units; mobile sticky jump menu. No clutter around equations.
- **Function, data and states:** Open real versioned sheets; search, bookmark or download where authorized. Don't create scientific formulas or content just to populate UI.

### `/ncert` — NCERT solutions navigator
- **Composition:** Class breadcrumb, subject cover grid, chapter index, exercise/question list and accessible answer reader. Mobile stepwise drilldown.
- **Function, data and states:** Choose subject > chapter > exercise > question; link back to chapter and free batch. Content provenance and permission required.

### `/tests` — Test centre
- **Composition:** Upcoming / available / completed tabs, exam cards with actual time/marks/duration and instructions CTA, past results concise. Mobile today/upcoming above list.
- **Function, data and states:** Read instructions, start or resume eligible test, review results by release policy; no false countdowns.

### `/assessments` — Assigned assessment desk
- **Composition:** Rows grouped due soon, submitted, feedback; subject chips and status plus due date. Desktop optional calendar side panel, mobile stacked list.
- **Function, data and states:** Open task, submit via authorized existing workflow, view released feedback. No assignments state links to class/batch.

### `/test-history` — Attempt history archive
- **Composition:** Chronological rows with test, date, score and status; filter by test type and subject, row links to result. Mobile compact cards; actual score scale always visible.
- **Function, data and states:** Open permitted results and review; mark incomplete/pending without fabricating score.

### `/flashcards` — Recall card workspace
- **Composition:** Deck cards by topic; session presents one big term/question, reveal button, known/revisit options, remaining count, keyboard shortcuts. Mobile full width card with bottom actions.
- **Function, data and states:** Reveal then self-rate; progress reflects saved deck state. No artificial streak pressure; empty links to available decks.

### `/revision` — Revision planner
- **Composition:** Topic list ordered by due date or learner-set priority; soft illustrated header, today queue, completed and upcoming. Mobile simple checklist with schedule sheet.
- **Function, data and states:** Start review, adjust permitted plan, jump to notes/questions; label suggestions by actual evidence, no punitive streak copy.

### `/mock-tests` — Exam simulation lobby
- **Composition:** Distinct dark-ink on paper exam setup, exam/subject selection, pattern, instructions, duration and previous attempts; no confetti in exam flows. Mobile same hierarchy.
- **Function, data and states:** Start eligible simulation, resume attempt if allowed, view genuine results. Never derive mock scores from sample data.

## Ask & Connect — support and learning community (9)

### `/ask` — Help-me-learn hub
- **Composition:** Three distinct illustrated tiles: submit a doubt, ask AI tutor, browse moderated discussions; below personal open doubts and help shortcut. Mobile full-width first action.
- **Function, data and states:** Choose help channel and route with existing source/context. No invented response ETA.

### `/doubts` — Doubt inbox and conversation
- **Composition:** List with answered/waiting status, subject and last updated, right-side conversation on desktop; mobile inbox to thread. Composer includes clear context and permitted attachments.
- **Function, data and states:** Submit, reply, mark resolved only if backend supports; safe attachment checks, report and remove personal data. Empty suggests asking first doubt.

### `/community` — Moderated academic discussion space
- **Composition:** Subject/topic tabs, searchable discussion list with genuine reply count, useful/resolved indicators and moderation links, thread detail. Mobile list-to-thread.
- **Function, data and states:** View/post/reply where permitted; report/block, private student information not exposed. No unsolicited private-contact discovery or fake engagement.

### `/ai` — AI tutor workspace
- **Composition:** Quiet chat with topic/context selector, conversation history rail, accessible composer, optional chips for explain/practice/check reasoning. Mobile history sheet.
- **Function, data and states:** Use real enabled tutor; disclose AI limits, ask clarifying questions, avoid exposing answers during protected assessments. Disabled service has visible fallback to doubts.

### `/announcements` — Academic bulletin
- **Composition:** Pinned urgent real notice, then dated list with class/batch scope and read state. Mobile full-width notice and archive list.
- **Function, data and states:** Open linked announcement; dismiss only noncritical notices where supported; no fake announcement entries.

### `/events` — Academic events agenda
- **Composition:** Upcoming calendar strip, event cards with actual date/time/location or online indication, archive below. Mobile agenda prioritized.
- **Function, data and states:** View or register if supported; display attendance/capacity only if known; cancel state explicit.

### `/mentorship` — Mentorship desk
- **Composition:** Illustrated overview, authorized mentor and appointment slots where present; upcoming appointment and past guidance list. Mobile stepwise appointment selection.
- **Function, data and states:** Request/confirm only real availability; protect minor privacy; no private contact info or fictitious mentor profiles.

### `/help` — Student help centre
- **Composition:** Prominent support search, grouped learning/account/resource topics, common articles, support case status or contact form below. Mobile article accordion/search.
- **Function, data and states:** Find answers or create authorized support request; show actual case receipt, no invented response time.

### `/account/records` — Academic records
- **Composition:** Header with verified academic context, term filter, record list and document viewer; restrained grayscale/pastel, no decorative metrics. Mobile list/detail.
- **Function, data and states:** View/download authorized records only; distinguish independent learner from institutional record absence.

## More — identity, records, utility and insights (17)

### `/more` — Personal utilities hub
- **Composition:** Profile strip, grouped rows for learning stats, schedule, saved content, account, support and commerce. White panel groups with small meaningful icons. Mobile full-width grouped list.
- **Function, data and states:** Navigate to exact route; role-aware availability; no duplicated main navigation.

### `/progress` — Learning progress map
- **Composition:** Course/subject progress bars with real numerators, unit list and last activity; desktop overview + detail, mobile stacked subjects.
- **Function, data and states:** Open unit/topic, resume next available material. No meaningless composite score.

### `/performance` — Performance overview
- **Composition:** Metric row with definitions and date range, line/bar chart with accessible table, topic breakdown. Mobile chart then detail rows.
- **Function, data and states:** Change time/subject, inspect real data; missing data or insufficient sample marked explicitly.

### `/achievements` — Achievement collection
- **Composition:** Original collectible-style earned badges, dated history, available criteria if backed by system; desktop grid, mobile two-up.
- **Function, data and states:** Open details; celebrate only actual earned items. No shame, locked paywall badges or fake rewards.

### `/certificates` — Credential wallet
- **Composition:** Certificate thumbnails only for issued credentials; issuer, date, course and verification state. Mobile single-column.
- **Function, data and states:** View or download real certificates. No certificates yet is a neutral state; no invented accreditation.

### `/calendar` — Academic calendar
- **Composition:** Desktop month/week grid beside agenda; responsive mobile date strip and accessible list; actual class/test/DPP events color coded with labels.
- **Function, data and states:** Navigate dates, open source, add personal reminder only when supported. Show timezone clearly.

### `/notifications` — Notification inbox
- **Composition:** Grouped recent messages with unread/read tabs, source and timestamp, notification preference link. Mobile list optimized for touch.
- **Function, data and states:** Open source, mark as read where supported; handle expired links and no notifications.

### `/profile` — Student identity and preferences
- **Composition:** Original avatar placeholder, class and board prominent, sections personal info and learning preferences. Desktop 2-column header plus cards, mobile stacked.
- **Function, data and states:** Edit via existing profile/edit, change supported class, verify updated phone if provider supports. Contact details private.

### `/settings` — Preferences control centre
- **Composition:** One-column grouped controls for accessibility/motion, language, notifications and learning preferences; only persisted options.
- **Function, data and states:** Toggle working preferences, confirm destructive changes, show pending/saved feedback; unavailable settings hidden or explained.

### `/account/security` — Account security centre
- **Composition:** Calm privacy-first layout: sign-in methods, verification, password and sessions if supported, account recovery links. Mobile grouped rows.
- **Function, data and states:** Change password via secure flow, verify contact, revoke sessions where supported; no unverified identity linking or sensitive logs.

### `/downloads` — Download manager
- **Composition:** List file name/format, size if known, batch/subject, downloaded/available status; real file actions. Mobile row menu.
- **Function, data and states:** Download or reopen actual permitted assets; offline availability only if real, retry failed downloads.

### `/books` — Academic book library
- **Composition:** Cover grid with class/subject and edition metadata, search and filters; detail page preview and source. Mobile 2-column covers.
- **Function, data and states:** Open permitted book or link to official source; no unauthorized copyrighted books or fake covers/editions.

### `/store` — Academic store catalogue
- **Composition:** Simple search/category bar, actual product cards with price/availability and accessible cover image. Mobile filter sheet and grid.
- **Function, data and states:** Open real product detail; commerce must use existing approved routes, no invented listings, payments or urgency.

### `/orders` — Order and receipt history
- **Composition:** Status tabs, order timeline/receipt cards with real total, date and order reference. Mobile detail panel.
- **Function, data and states:** View real invoice/order detail, contact support; payment and shipping states from provider only.

### `/bookmarks` — Saved learning collection
- **Composition:** Filter by lessons, resources, discussions and other supported entities; compact previews with source and saved date; mobile list.
- **Function, data and states:** Open source or remove saved item, handle retired/restricted items gracefully.

### `/analysis` — Attempt analysis laboratory
- **Composition:** Result summary, subject/topic matrix, wrong/unanswered/correct filters and question review. Mobile sequence summary > topic list > review.
- **Function, data and states:** Drill into authorized attempts and suggested revision based on real performance. No fake percentile or rank.

### `/reports` — Learning report centre
- **Composition:** Period and scope filters, accessible report cards/table, actual report date and generated status. Mobile list.
- **Function, data and states:** Open or export existing report where supported, show unavailable generation honestly; keep institution scoping.


## Supporting route contracts
Preserve verified detail routes: /batches/[slug], /courses/[id], /study/[lesson], /dpp/[id], /tests/[testId], /tests/[testId]/instructions, /tests/[testId]/attempt, /tests/[testId]/result, /community/[[...thread]], /doubts/[[...thread]], /events/[id], /mentorship/[id], /profile/edit, /books/[id], /auth/continue and /auth/reset. Retain existing aliases and public/staff/guardian routes, cart/checkout/order flows; no unsupported deep links. Design the detail and state variants as follow-on frames. Any unverified route is not assumed to exist.

## Replacement development sequence (proposed; no release claim)
- UI01 — create high-fidelity responsive shell, announcement, starting/loading/error templates, auth/onboarding/profile class edit flows. Core library validation and original artwork direction. Establish first design prototype before code.
- UI02 — Home + 9 Learn families, Free Resource and batch/course/lesson reader details. Prioritize mobile learning and actual enrollment.
- UI03 — 14 Practice families and exam/attempt/result detail suite. Verify real persistence and test constraints.
- UI04 — 9 Ask & Connect families including safety-sensitive community, help and account records.
- UI05 — 17 More families, profile/settings/security plus insights, saved resources and existing commerce. Profile edit prototype from UI01 integrated; no duplicate route.
- UI06 — full visual QA and product acceptance, keyboard/assistive tech, route inventory, end-to-end journeys, staging with authorized test accounts, release after verification. No additional maintenance phase before actual design creation.
For each family: 1440 + 390 frames, tablet and 320px behavior, common states and any necessary detail/interaction prototypes; in Figma create 50 desktop + 50 mobile primary screen compositions as a minimum, plus detail and state variants. Build screen-specific presentational components from scratch instead of merely painting existing components. Retain adapters only where required for backend parity; convert in tested slices. Keep public landing, data and authorization untouched. Do not delete working old UI until new version passes equivalence checks. Direct commits per user's previous workflow with clear scope and measured test results, no unsolicited PR.
 
## Acceptance
- All 50 route families reachable through relevant grouping or contextual links; meaningful back behavior, active navigation, no dead actions. Deep-link permissions preserved.
- Signup/login, onboarding, class updates and Free Resource zero-price enrollment tested with authorized staging accounts under configured providers; no bypass verification, no duplicate enrollment; class change does not destroy history.
- No visual overlap, clipping or sideways scroll at 320/360/390/768/1024/1440; 200% zoom, keyboard access, sensible focus, contrast meeting WCAG AA, 44px preferred control targets, reduced motion. Skeleton correctly matches final page anatomy, permission/errors distinguish from empty data.
- All assumed features map to current real data contracts before implementation; absent services truthfully unavailable. Use server-side auth/entitlements. No fake data or private information. Test interrupted requests, retry, reconnect, save/submit/duplicate flows.
- Compare each Figma frame against implementation; capture authenticated staging screenshots, review with owner, verify routes and CI/build/tests; no claim of production-ready until real deployment verification.
- Measure usability with legitimate test accounts: time to locate a class resource, enrollment friction, return to lesson, completion of a practice set, locating feedback and finding help. These are proposed evaluation tasks, not measured outcomes.

## Research status
Completed: desk research and 50/50 primary family composition proposals; critical flow and execution blueprint. Not complete: high-fidelity screen creation, interaction prototypes, visual verification, code rebuild and deployment. Existing production application remains unchanged by this document.
