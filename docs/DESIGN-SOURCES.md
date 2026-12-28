# EduCore V2 — design source register

EduCore V2 is a new, original education-platform interface. The source projects below were reviewed as design and implementation references from the VELORYZ Studio repository. EduCore does not present their demo content, brands, customer claims, or business flows as its own.

## 8B Design Studio — Onda

- Mirrored reference: `VELORYZ-Studio/public/design-source-previews/os-portfolio-and-agencies-8b-design-studio/`
- Upstream: https://github.com/8bsite/design-studio-website-template
- Live reference: https://8bsite.github.io/design-studio-website-template/
- Template information: https://8b.com/templates/onda/
- License in the mirrored source: MIT.
- Design elements studied: oversized editorial typography, high-contrast composition, strong section pacing, a restrained accent palette and scroll-led visual rhythm.
- EduCore adaptation: used as composition and motion direction; the EduCore student UI is independently authored and retains its own information architecture and functionality.

## Lumen — cinematic SaaS interface

- Mirrored reference: `VELORYZ-Studio/public/design-source-previews/os-dashboards-and-saas-lumen-cinematic-ai-saas/`
- Upstream: https://github.com/MiddleSugar7000/lumen-saas-landing-page-template
- Live reference: https://middlesugar7000.github.io/lumen-saas-landing-page-template/
- License in the mirrored source: MIT.
- Design elements studied: deep ink surfaces, ember contrast, hairline divisions, live-data presentation, compact UI modules, and restrained transitions.
- EduCore adaptation: applies the visual language to learning data, course navigation, class schedules and student tasks. Lumen's fictional product metrics and landing-page copy are not reused.

## VELORYZ Design System R45 and motion references

- `VELORYZ-Studio/docs/design-system-r45.md`
- `VELORYZ-Studio/public/veloryz-design-system-r45.css`
- `VELORYZ-Studio/public/agentura-motion.css`
- `VELORYZ-Studio/public/lenis-motion-2026.css`
- Design elements studied: semantic tokens, strong focus visibility, practical touch targets, responsive rhythm, compositor-friendly movement and reduced-motion support.

## Implementation notes

- EduCore V2 components and stylesheet are newly authored for EduCore.
- No third-party application source files are copied into EduCore by this change.
- MIT license files remain available in the VELORYZ source repository. If source code from either upstream template is copied into EduCore in a later change, include the applicable upstream copyright and MIT license text with the copied portions.
- EduCore's authentication, institutional permissions, enrolment checks, admission requests, payment-provider verification and student records remain governed by EduCore's own application code and data policies.


## Campusly — Student portal dashboard (MIT)

- Upstream repository: https://github.com/mmrahmanbappi/100-free-admin-dashboards
- Source folder: `campusly/`
- Template page: `https://mmrahmanbappi.github.io/100-free-admin-dashboards/templates/campusly/`
- License: MIT. Copyright (c) 2026 mmrahmanbappi.
- Reused/modified source: the responsive dashboard stylesheet, layout conventions, navigation structure, cards, table, calendar, and overview screen composition.
- EduCore adaptation: copied and scoped the Campusly design CSS under `.ec-campusly`; adapted its page structure to EduCore React/Next.js routes; changed the design tokens to EduCore's green/ivory palette; replaced every Campusly sample name, number, grade, fee, schedule and attendance value in the dashboard with authenticated EduCore records. The original sample data is not used.
- License notice: the complete MIT text is included at `licenses/Campusly-MIT.txt`.
