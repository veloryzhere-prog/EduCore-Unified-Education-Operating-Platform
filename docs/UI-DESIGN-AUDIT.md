# EduCore UI / component audit and reference-led redesign

**Scope:** audit and visual refresh of the private EduCore App Router, shared UI shells and reusable page components.  
**Target branch:** `main`  
**Updated:** 27 December 2026

## Reference direction

The supplied reference image establishes a light editorial education interface: a compact brand/search/login header, a second category-navigation row, a large typographic hero, overlapping student photography, a visible popular-course grid, fine dividers and restrained decorative accents.

EduCore now follows that composition while retaining its own name, routes and product capabilities. The design uses warm ivory and paper surfaces, ink typography, subtle lavender and muted yellow accents, photographic learning imagery, and precise hairline dividers. It intentionally avoids a generic dark AI dashboard aesthetic.

## Audit findings

### 1. The UI was split across multiple design languages

The application had several independently evolved shells:

- Public/PW-reference pages in `pw-reference.css` and `PWNav` / `PWFooter`.
- Signed-in student routes in `StudyFrame` with their own student navigation and content surface.
- Institution, teacher and administrator routes in `InstituteFrame` with a separate teal navigation system.
- Batch-level academic operations in `WorkspaceFrame` with another green/blue visual system.
- Older generic workspace and auth styles in `globals.css`.

That created inconsistent typography, control heights, sidebars, card treatments, action colors, content widths and responsive patterns. The same product could look like different products depending on the route.

### 2. Route count is not the same as independently designed pages

The current App Router contains **156 page entry points**. Many are adapters around shared page experiences (resource libraries, lecture catalogues, student home, tests, accounts and operations). Shared shells and reusable page primitives therefore offer much broader design leverage than one-off page CSS.

### 3. Shared component audit

| Area | Existing component(s) | Audit finding | Reference-led direction |
|---|---|---|---|
| Public navigation | `PWNav`, `PWFooter` | Old horizontal links and dropdown competed with the landing hero | Two compact rows: brand/search/login followed by categories and key navigation |
| Public landing | `src/app/page.tsx`, `PWBanner` | Rotating banner and icon illustration did not match the reference composition | Editorial left-aligned hero, photographic collage, visible course cards |
| Student application | `StudyFrame`, `PersistentRail` | Independent visual language and dense navigation | Warm neutral shell, compact active states, lighter header and consistent card surfaces |
| Student primitives | `PageHeading`, `Surface`, `ActionLink`, `Action`, `EmptyState` | Shared primitives did not share a consistent material treatment | Common paper surfaces, ink controls, fine borders and restrained hover states |
| Institution/admin | `InstituteFrame`, `InstituteHeading`, `InstituteMetrics` | Teal framing diverged from the public/student brand | Neutral shell, clear role navigation, compact metrics and readable tables |
| Academic workspace | `WorkspaceFrame`, `MetricStrip`, `Chapter` | Third shell with separate palette | Shared tokens, calm chapter accordions, consistent metrics and controls |
| Public/resource catalogue | `BoltShell`, `ResourcePage`, `ResourceGrid` | Tailwind and hand-written styles produced uneven cards and filters | Standardized catalogue cards, filters, buttons and empty states |

## Implementation

- `src/app/design-refresh.css` is loaded last by `src/app/layout.tsx` and harmonizes the public, student, admin, teacher, academic, account and catalogue shells.
- `src/components/pw-reference/navigation.tsx` now provides the two-row brand/search/login header, responsive course navigation and footer.
- `src/app/page.tsx` now presents the photo-led EduCore introduction, course cards, learning capabilities and study tools.
- Mobile breakpoints convert the desktop navigation to a compact mobile menu and collapse the course and benefit grids.
- Reduced-motion preferences are respected; transitions are deliberately subtle.
- No new runtime dependency was added.
- Existing route logic, server actions, Supabase queries, role checks, MFA gates, payments, and demo/live data conditions were left in their existing components.

### Photography

The landing page uses Unsplash photos identified as free to use under the Unsplash License. Photographer credit is shown in the public footer: Sanket Mishra, Jadon Johnson and Vitaly Gariev. The image assets are served from the Unsplash image CDN; they are not copied into the repository.

## Verification boundary

The updated source files and latest `main` branch head were retrieved after commit. The stylesheet import order, key component markers, responsive styles and CSS brace balance were checked. These checks do **not** replace:

- `npm run verify` (tests and TypeScript typecheck)
- `npm run cf:build` (Cloudflare/OpenNext build)
- browser checks at desktop, tablet and mobile widths
- a live Cloudflare preview review for image loading, typography and page overflow

This GitHub editing session did not execute the private repository's Node/Cloudflare build and did not inspect a live deployment. Those results remain unverified.
