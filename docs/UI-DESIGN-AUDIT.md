# EduCore UI audit and full-site reference redesign

**Target branch:** `main`  
**Updated:** 27 December 2026  
**Scope:** shared UI shells, page primitives and representative route adapters across the App Router.

## Reference direction

The supplied reference image defines a light editorial education experience: compact brand/search/login header, a second navigation row, large typography, layered student photography, popular-course cards, fine dividers and restrained decorative accents.

EduCore's updated direction uses warm ivory and paper surfaces, near-black typography, muted lavender and butter-yellow accents, candid learning imagery, and quiet hairline dividers. It avoids the generic dark AI dashboard look. Student, teacher and administrator areas retain the dense navigation and data controls their tasks require, but share the same underlying visual language.

## Audit findings

### 1. The original design system had multiple competing visual languages

The repository contained independently evolved shells:

- Public/PW-reference pages using `PWNav`, `PWFooter` and `pw-reference.css`.
- Signed-in student pages using `StudyFrame` and `PersistentRail`.
- Institution, teacher, parent and administrator pages using `InstituteFrame`.
- Batch-level academic operations using `WorkspaceFrame`.
- Older generic, Bolt/Tailwind and standalone CBT pages with independent colour and spacing conventions.

This caused inconsistent typography, control sizes, sidebars, card treatments, action colours, content widths, and responsive behaviour.

### 2. Route count does not equal independently built page components

The current App Router tree contains **156 page entry points**. Many are route adapters around shared components. The largest design leverage therefore comes from updating the shared shells and the components mounted by multiple routes, while preserving route-specific data and actions.

### 3. Route-family coverage

| Route family | Shared components / patterns | Work included |
|---|---|---|
| Public landing and marketing | `src/app/page.tsx`, `PWNav`, `PWFooter` | Two-row brand/search/login header, category navigation, photo-led hero, course cards, learning features, resource panel and footer |
| Public course and batch catalogues | `BoltShell`, `DemoCatalogue`, live catalogue pages | Warm catalogue canvas, calmer filters, consistent buttons, course cards, status and form treatment |
| Student workspace | `StudyFrame`, `PersistentRail`, `StudentHome` | Neutral header and rail, active states, responsive navigation, learning banners, cards, headings, buttons and account surfaces |
| Academic library and practice | `AcademicHub`, `Notes`, `Books`, question bank, flashcards and revision components | Reader surfaces, subject tiles, question options, feedback, filters, formula cards and data tables |
| Tests and CBT | `ExamCatalogue`, exam result components, `ec-cbt-app`, legacy `cbt` | Question paper, palette, timer, options, result state and responsive test layout |
| Doubts, community and engagement | `Engagement` and `ec-engage-*` | Threads, replies, meta, actions, filters and discussion side panels |
| Student support and account | `StudentSupport`, profile, notifications and settings components | Profile hero, metrics, support cards, settings rows, notices and account navigation |
| Store and commerce | `StoreUI`, orders, cart, checkout and receipts | Product cards, book covers, cart lines, order cards, price and confirmation surfaces |
| Institution and programmes | `InstitutionShell`, `InstitutionContent`, `AcademicShell`, programme and admission components | Local navigation, programme cards, academic panels, forms, scholarship and admission previews |
| Staff and administration | `InstituteFrame`, `WorkspaceFrame`, admin and teacher pages | Role rails, metrics, operation panels, enrollment, table, forms and chapter controls |
| Trust and legal | `TrustPage`, sitemap and quality states | Policy header, trust navigation, long-form content, tables and support links |
| Authentication and security | `/auth`, `AccountDrawer`, MFA/security and password flows | Account form, modal drawer, password fields, errors, notices and privileged verification surface |

## Shared component audit

| Area | Audit finding | Refresh direction |
|---|---|---|
| Public navigation | Legacy wide links and old dropdown proportions | Two compact rows, search-first header, responsive menu |
| Public landing | Rotating banner and generic illustration did not resemble the reference | Editorial display typography, candid photography, decorative collage, course cards |
| Student application | Independent visual style and mixed card treatments | Paper surfaces, restrained lavender, clear active rail states |
| Institution/admin | Teal shell visually separated from the student product | Same warm canvas, ink controls, muted active states, dense readable tables |
| Academic workspace | Third palette and legacy controls | Unified metrics, forms, accordions and chapter panels |
| Resource and practice UI | Different filter, feedback and reader surfaces | Consistent reader width, filters, options, feedback and status |
| Store and checkout | Teal/blue commerce treatment did not match the rest of EduCore | Quiet retail surfaces, paper cards, consistent pricing and action controls |
| Authentication | Full-page login and account drawer used old saturated purple styling | Warm paper panel, ink primary action, subtle lavender focus and borders |

## Implementation committed

- `src/app/page.tsx` — rebuilt the public homepage to follow the supplied layout.
- `src/components/pw-reference/navigation.tsx` — new two-row navigation with a course search action, responsive mobile menu, and footer.
- `src/app/design-refresh.css` — site-wide visual layer covering public, student, academic, institution, staff, admin, trust, auth, catalogue, support, CBT and commerce component families.
- `src/app/layout.tsx` — loads the new layer after legacy stylesheets so the shared tokens and component rules apply consistently.
- `docs/UI-DESIGN-AUDIT.md` — this audit record.

The design refresh is presentation-focused. Existing route logic, Supabase access, server actions, authentication, role checks, MFA gates, payment handling, and demo/live data boundaries were retained.

### Design choices

- **Editorial, not generic AI:** warm paper backgrounds, ink typography and restrained lavender/yellow accents.
- **Clear hierarchy:** display type for major headings, compact overlines, readable body copy and consistent section rhythm.
- **Tactile surfaces:** modest radii, fine borders, subtle shadows and hover lift only where useful.
- **Task-appropriate density:** student cards remain visual, admin tables remain scannable, test screens prioritize question visibility.
- **Responsive structure:** desktop rails turn into horizontal mobile navigation; cards and columns collapse at tablet and phone widths.
- **Accessible motion:** focus indicators remain visible and reduced-motion preferences are respected.
- **No added runtime dependency.**

### Photography

The landing uses remote Unsplash CDN imagery and links to the provider's license. Individual photographer metadata is not asserted without source verification. No binary image assets were added to the repository.

## Verification boundary

After the final CSS commit, the current `main` branch head was retrieved and checked. The new stylesheet exists, its CSS braces are balanced, the root layout imports it after the legacy styles, and expected selectors for each major shell family are present.

**Not executed in this GitHub editing session:**

- `npm run verify` (unit tests and TypeScript typecheck)
- `npm run cf:build` (Cloudflare/OpenNext production build)
- Browser regression across the 156 route entry points
- Live Cloudflare preview verification at desktop, tablet and mobile sizes

GitHub returned no status checks for the latest commit. The source-level checks above are not a substitute for the build or browser tests. The redesign is committed to `main`, but a clean production build and live deployment are not being claimed.


## 27 December follow-up

- Added a source-level regression in `tests/design-refresh.test.mjs` for root CSS import order, homepage composition, navigation/search behavior, shared shell selector coverage, responsive breakpoint presence and reduced-motion support.
- Updated `e2e/public.spec.ts` so its homepage assertion matches the new editorial heading and checks the responsive category menu.
- Verified that the committed npm lockfile's root dependencies and devDependencies match `package.json`; CI/local setup should use `npm ci`.
- These tests have been added/updated but were **not executed** in this editing session. No production compilation, browser run or live Cloudflare verification is claimed.


## Motion study and dimensional redesign — 27 December 2026

The supplied 24-second reference video was inspected at one-second intervals. Its distinctive sequence is a near-black cinematic opening with a rotating glossy abstract sculpture, then light editorial product pages, a second dark feature interlude with floating capability labels, followed by human-centred content and a dark closing call to action. The 3D forms use liquid-like purple, orange, green and cyan materials; elliptical orbit lines, small floating interface cards and slow camera/object drift give the composition depth.

EduCore now translates that visual grammar into an education-specific experience:

- `src/components/visual/learning-motion-scene.tsx` is a reusable client component. It uses layered CSS 3D shapes, conic-gradient material surfaces, ellipsoidal orbital rings, floating interface labels and pointer-reactive camera tilt. It adds no WebGL or three.js dependency.
- The public home hero is now a dark cinematic opening with "Unlock the future of your learning", the animated sculpture, clear course/study CTAs and a return to the light editorial course sections below.
- The learning-experience band alternates back to a dark feature section to follow the reference's light/dark pacing.
- The signed-in student home and Study landing use compact versions of the same scene.
- Teacher, parent and administrator overview pages use role-specific scene banners. The shared student, institution and academic workspaces carry a small dimensional orbital brand mark, dark top bar and common accent treatment on inner routes.
- The scene is responsive, uses touch-safe pointer behavior, has a reduced-motion fallback and remains decorative rather than becoming a source of fabricated data. Existing server queries, role gates, MFA, links and workspace navigation remain in their original page logic.

### Motion implementation boundary

This is a CSS-based 3D treatment, not a real-time WebGL model or imported 3D asset. The glossy volume is produced through layered gradients, inset highlights, perspective transforms, shadowing and independent motion loops. The pointer affects the scene's camera tilt; it does not alter the underlying application data. It was chosen to keep the page lightweight and avoid introducing a new 3D runtime dependency.

Source regressions were updated to cover the new homepage scene, pointer handler, workspace usage and dimensional CSS. The Playwright test now checks the scene is visible, pointer tilt is applied, and the mobile viewport remains within width. The tests are committed but have not been executed in this editing session. A Next/Cloudflare build, actual desktop/mobile browser review and live deployment are still required before calling the visual release verified.
