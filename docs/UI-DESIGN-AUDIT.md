# EduCore design audit and simplification

**Updated:** 27 December 2026  
**Branch:** main  
**Scope:** public homepage, reusable visual component, student workspace, teacher, parent, admin and shared CSS systems.

## Why the previous UI looked AI-generated

The issue was cumulative visual patching, not a lack of effects. The previous design-refresh.css had grown to 148,079 characters and 2,631 lines. It contained 62 gradient declarations, 117 box-shadow declarations, 46 !important declarations and three root token blocks. It restyled components that already had dedicated page-family stylesheets.

This produced several recognisable symptoms:

1. No visual hierarchy: floating badges, labels, borders, gradients and shadows competed with the actual course and workspace information.
2. Fake 3D treatment: the hero sculpture was assembled from multiple gradient-filled CSS spans. It behaved like decorative stickers, not a cohesive rendered object.
3. Repeated hero template: the same animated welcome banner appeared on student, teacher, parent and admin pages even though those users have different tasks.
4. Inconsistent workspaces: later dark-header and orbital-brand patches fought with the existing student, institution and academic shells.
5. CSS patch debt: successive appended v2/v3/v4/motion sections created multiple token definitions and fragile overrides.

## Design principles adopted

- One source of truth: one token block in the shared design layer.
- Editorial first: warm neutral background, ink typography, a single muted green accent, restrained borders and few shadows.
- One hero focal point: the public homepage has one 3D artwork, not floating feature cards, annotations and orbiting decorative labels.
- Purpose-built workspaces: student pages prioritise learning; teacher pages prioritise assigned classes and submissions; parent pages prioritise verified learner progress; administration pages prioritise records and operations.
- Minimal surfaces: cards are reserved for distinct content groups, not used as a default wrapper for every section.
- Motion with a reason: the hero's 3D object is the only prominent animation. Workspace pages stay quiet and responsive.
- Accessible rendering: WebGL fallback, reduced-motion rendering, responsive stage sizing and semantic alternative text.

## Changes committed

### Public homepage

- Rebuilt the homepage around a compact hero, one 3D artwork, three course entry cards and a simple directory of learning pathways.
- Removed promotional card duplication and the previous dark feature interlude.
- Preserved course routes, search navigation, public footer and signed-in redirect.

### 3D artwork

- Replaced the CSS-gradient sculpture with a small custom WebGL shader scene.
- The shader ray-marches a single sculptural loop with surface normals, lighting, specular response and a restrained metallic violet/warm finish.
- Pointer movement gently changes the object orientation.
- No new package was added; the repository's installed motion package remains unused by this scene.
- Reduced-motion users receive a static frame.

### Workspaces

- Removed the repeated 3D welcome panels from student, teacher, parent and admin pages.
- Student home and Study now start with compact page headings and task links.
- Removed the decorative orbit mark from student, institution and academic workspace headers.
- Normalised student, institute/admin and academic shells to the same light paper/ink/green-accent system while retaining their navigation and real data operations.

### Design layer

- Replaced the 148 KB append-only CSS patch stack with a 37 KB shared layer of 443 lines.
- Current source audit: one root token block, zero CSS gradient declarations, 16 box-shadow declarations and 12 !important declarations (reserved for reduced-motion overrides).
- Removed the broad Tailwind class-substring selectors that were fragile in production CSS parsing.
- Kept existing page-family stylesheets and route-specific component logic in place.

## Verification

Source read-back confirms:
- WebGL scene is only mounted on the public homepage.
- Student, teacher, parent and admin pages no longer import the scene or render the repeated motion banner.
- Student, institution and academic shell headers no longer render the orbit mark.
- Shared stylesheet has balanced braces, one root token block and no old motion-card/banner selectors.
- Updated unit and browser regressions check the new homepage, WebGL artwork, simplified workspace treatment, reduced-motion support and responsive navigation.

Not claimed as complete: the project has not yet been compiled or browser-tested in this session. The Node unit suite, TypeScript, Next build, Cloudflare/OpenNext build and live deployment must still be run against the final commit. No production deployment success is implied by a GitHub commit.


## Final source review — 27 December 2026

- The 3D canvas now pauses when outside the viewport or when the browser tab is hidden. Its render scale is lower on coarse-pointer devices, with an upper DPR cap on desktop. Reduced-motion mode draws a still frame.
- The student batch summary strip was flattened: the inherited repeating-ring pseudo-element and large dark gradient banner were removed.
- Institutional and academic public pages now share the neutral surface/ink/accent system; the generic floating institutional icon illustration is hidden rather than competing with the page heading.
- Final GitHub read-back passed 15 source-structure checks: one token root, no gradient declarations in the shared stylesheet, no fake floating-card/banner/orbit selectors, single homepage WebGL scene, off-screen lifecycle, responsive rules, and workspace role-specific content.
- This is a code/source audit only. Tests, TypeScript, production compilation, browser visual review and the Cloudflare Worker have not been executed after these changes.
