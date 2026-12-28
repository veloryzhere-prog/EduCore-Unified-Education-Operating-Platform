# EduCore engineering release gates — 2026-12-29

## Scope
Maintain the existing five-workspace student navigation and shared visual identity. Stabilization is additive, not a rewrite. The production Worker is not updated by this change.

## Delivered in this branch
- Restore route resolution for recorded lessons, whiteboards and published notes; personal notebooks remain separate.
- Select the dedicated Question bank, Flashcards and Revision sidebar destinations.
- Update assertions to validate the current grouped navigation rather than retired labels. Preserve existing authorization and no-demo checks.
- Improve shared muted text color from `#74766f` to `#62655d`; add a normal-text contrast regression test.
- Record the additive database index and policy-expression optimization as an explicitly named audit SQL file. The live migration was applied separately; review its migration-history alignment before applying to another environment.

## Release gates (must be independently verified)
1. **Build**: clean checkout, Node 22+, `npm ci`, `npm run verify`, `npm run test:unit`, `npm run build`, `npm run cf:build`. Review npm audit findings and dependency changes individually. Do not use a blanket force upgrade.
2. **Security**: use synthetic tenant accounts in a staging database. Verify role boundaries, outsider denial, private storage, session expiry, MFA and safe error handling. No production student records or secrets in screenshots/logs.
3. **Product**: verify authenticated routes for each authorized role, admissions and learning flows, and empty/error states. Provider integrations should use their own sandbox/test mode; do not confuse fixtures with live data.
4. **Experience**: check 360/390/768/1280 widths, keyboard focus, screen reader names, active navigation, reduced-motion preference, loading/error/empty states, and text contrast. Run Playwright tests and review screenshots.
5. **Operations**: record the deployed commit/version, build evidence, review signoff, backup/rollback plan, observability and incident owner. Keep production changes gated on a green build.

## Verification status
The contrast regression passed against the proposed stylesheet locally. A previous CI run failed six obsolete navigation assertions; the new branch must run its own full suite before merge. Live public landing and sign-in modal were smoke-checked; protected workflows have not been verified with role-specific test accounts. No claim of production readiness is made.

Source of truth: this repository for code and the approved deployment; Linear for implementation blockers and acceptance tracking. Never commit credentials or personal student records.
