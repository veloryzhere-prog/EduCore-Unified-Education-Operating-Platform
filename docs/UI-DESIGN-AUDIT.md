# EduCore UI / component audit and visual refresh

**Scope:** read-only audit of the private repository's App Router, shared presentation components and styles, followed by a presentation-layer refresh.  
**Target branch:** `main`  
**Date:** 27 December 2026

## Audit findings

### 1. The UI was split across multiple design languages

The application had several independently evolved shells:

- Public/PW-reference pages in `pw-reference.css` and `PWNav` / `PWFooter`.
- Signed-in student routes in `StudyFrame` with a purple-on-grey student surface and a dark global header.
- Institution, teacher and administrator routes in `InstituteFrame` with a teal navigation system.
- Batch-level academic operations in `WorkspaceFrame` with a separate green/blue visual system.
- Older generic workspace and auth styles in `globals.css`.

The result was inconsistent brand colour, type scale, control heights, border radii, sidebar density, content widths and mobile behavior. The same application looked like several products depending on the route.

### 2. Route count is not the same as independently designed pages

The current App Router contains **156 page entry points**. A substantial portion are deliberately small adapters that mount shared experiences (for example the resource library, lecture catalogue, student home, exam experience and account pages), while others redirect or resolve a detail route. They should not each grow their own CSS. The highest-leverage design targets are the shared shells and page primitives used by those routes.

### 3. Shared component audit

| Area | Existing component(s) | Finding | Refresh direction |
|---|---|---|---|
| Public navigation | `PWNav`, `PWFooter` | Legacy spacing and nav density; visual language differs from app | Glass-white navigation, stronger brand and responsive menu |
| Student application | `StudyFrame`, `PersistentRail` | Many links and route sections; content cards and hero lacked hierarchy | Better rail density, sticky utility bar, editorial hero and consistent cards |
| Student primitives | `PageHeading`, `Surface`, `ActionLink`, `Action`, `EmptyState` | Existing reusable primitives were under-used visually | Standardize heading, surface, actions, form and empty-state treatments |
| Institution / admin | `InstituteFrame`, `InstituteHeading`, `InstituteMetrics` | Teal frame and tables visually separate from student experience | Shared neutral canvas, indigo action colour, tighter admin tables |
| Academic workspace | `WorkspaceFrame`, `MetricStrip`, `Chapter` | A third shell and third action palette | Shared tokens, consistent chapter accordion and metric cards |
| Public / resource catalogues | `BoltShell`, `ResourcePage`, `ResourceGrid` | Tailwind page styles mixed with hand-written application styles | Shared card, filter, form and button language |

### 4. Design principles adopted

- **Editorial, not generic AI:** warm paper canvas, deep ink, electric violet and a restrained citron accent; no default dark-gradient full-page look.
- **Clear hierarchy:** larger display headings, short section labels, consistent section spacing and readable supporting copy.
- **Tactile surfaces:** 14–18px card radii, hairline borders, restrained shadows and small hover lift only where it improves affordance.
- **Functional density:** admin tables remain dense and scannable; student cards stay visual and spacious; empty states remain honest.
- **Responsive by structure:** sidebars become horizontally scrollable tool rails on small screens; card grids collapse without horizontal overflow.
- **Accessible motion:** visible focus rings, clear control sizes, and reduced-motion support. No heavy animation or new runtime dependency.

## Implementation in this refresh

- Added `src/app/design-refresh.css` as the final shared presentation layer.
- Imported it last in the root layout so the refreshed tokens and shell styles consistently win over older route styles.
- Harmonized public, student, institution/admin, academic workspace, auth, legacy, catalogue and policy page styling.
- Kept existing route logic, server actions, Supabase queries, role checks, MFA gates, payment flows and demo/live data rules untouched.
- Preserved the existing shared component architecture rather than cloning pages or introducing a second component library.

## Verification and remaining audit boundary

The update is CSS-only plus a root-layout stylesheet import. It does not change application behavior or data access. Repository-level `npm run verify` (unit tests and TypeScript typecheck), browser regression tests, and a live Cloudflare preview still need to be run in the project's build environment; this GitHub editing session does not execute the repository's Node/Cloudflare build. The private reference conversation link supplied with the request was not accessible through the browser tool, so the audit was grounded in the current repository's `main` tree and source files.
