# EduCore

**Unified education operating platform** — a private Veloryz Studio client project.

EduCore is a Next.js App Router application with Supabase SSR authentication, organization-scoped authorization, guarded student/staff/administrator workspaces, academic resource experiences, and a shared editorial design system.

## Current implementation status

- The App Router contains 156 page entry points. Many are thin route adapters to shared components and page families; they are not 156 separate standalone implementations.
- The public homepage uses a restrained editorial layout with one real-time WebGL sculptural object, three course entry points and a simple learning-tool directory. The animation stays inside the hero and respects reduced-motion preferences.
- Shared styling covers student, teacher, parent, admin, academic, institution, trust, authentication, catalogue, store and examination families. Workspaces use clear navigation, neutral surfaces, consistent headings and content-first overviews; decorative 3D banners and orbiting header marks have been removed.
- The shared stylesheet is a compact token and component layer loaded after page styles. It replaces the former accumulated override stack.
- Responsive rules cover desktop, tablet and phone widths. Reduced-motion and visible focus treatments are included.
- The navigation search submits to the course catalogue; existing sign-in and student-home routing are preserved.
- A regression test protects the homepage, navigation and shared design-layer integration.

The UI refresh does **not** convert demo content into live institutional data and does not imply that external services have been configured. Demo screens remain clearly labelled; payment and admission previews do not claim to collect real funds or submit real applications.

## Repository setup

Requirements: Node.js 22 or newer and npm 10.9.2.

```bash
npm ci
npm run verify
npm run build
```

For local development:

```bash
cp .env.example .env.local
# Set the Supabase publishable key from the EduCore project settings.
npm run dev
```

For Cloudflare Workers / OpenNext:

```bash
npm run cf:build
npm run cf:preview
```

The repository's deployment notes are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). The connected Cloudflare project must retain the exact Worker name and self-reference binding in `wrangler.jsonc`. The public Supabase URL and publishable key are build-time configuration; `APP_ORIGIN` is a runtime origin setting. Never put a Supabase service-role key in a `NEXT_PUBLIC_*` variable.

## Verification

`npm run verify` runs the Node test suite and TypeScript typecheck. `npm run build` performs a Next.js production build. `npm run cf:build` builds the Cloudflare/OpenNext worker. `npm run test:browser` runs the Playwright suite and expects a local server unless `EDUCORE_TEST_ORIGIN` is set.

The source-level design regression is in `tests/design-refresh.test.mjs`; public homepage and responsive navigation checks are in `e2e/public.spec.ts`.

**A source commit is not proof of a successful deployment.** A release is only verified after the build, browser checks, and the actual Cloudflare Worker response have been observed.

## Authentication and access

Google/password authentication uses Supabase SSR. Profiles are created by the auth flow, but permissions must come from approved organization memberships. A user cannot assign themselves a role. Privileged workspace actions require the configured MFA assurance level.

No first owner should be created automatically. The institution must verify the intended operator's Supabase Auth identity, explicitly authorize the owner membership, require TOTP enrollment/verification, and confirm the audit record before exposing administration to real users.

See [docs/SETUP.md](docs/SETUP.md), [docs/PROGRESS.md](docs/PROGRESS.md) and [docs/UI-DESIGN-AUDIT.md](docs/UI-DESIGN-AUDIT.md) for setup, outstanding launch gates and the route-family UI audit.
