# Stabilization release gates — 29 Dec 2026

This branch preserves the latest Phase 0–4 Student OS delivery. It adds the remaining route-alias corrections, reconciles outdated regression assertions, improves muted text contrast, and records the additive database migration already applied separately.

Before merge: run locked install, npm run verify, npm run test:unit, npm run build, npm run cf:build, and browser accessibility/route checks. Before deployment: test using synthetic role-specific tenant accounts; review dependency findings, verify provider sandbox configuration, confirm migration history, review rollback and record the deployed commit. No production student data or credentials in fixtures, reports or logs. The contrast regression passed locally; remaining checks require CI and staging. The public landing/sign-in modal was smoke-checked, not authenticated workflows.
