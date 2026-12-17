# Parts I–N implementation and acceptance record

## Release contract
No replacement of the established Home, Study, profile or public site layouts. New institution records are accessed from verified membership links and the existing role navigation. No new user accounts, grants to individuals, real charges or legal publication. All privileged role operations require MFA at the database boundary.

| Part | Implemented in this release | Remaining release gates |
|---|---|---|
| I | Institution-issued fee requests, cancellation, guardian/learner ledger, audited finance authorization, test-only Razorpay request/signature/capture-match helper | Select payment provider and obtain sandbox credentials; implement connected order checkout, verified webhook/settlement and atomic purchase entitlement; subscriptions, coupons, tax invoices, refunds, reconciliation and negative provider E2E. No gateway is connected and no test result may settle a real invoice. |
| J | Versioned report-card snapshots with teacher draft/admin publish and withdrawal, real score register joining existing submitted exams and graded assignments; scoped learner, guardian and assigned-teacher views; existing enrollment, admission, attendance, class and curriculum engines preserved | Formal term/date filtering and grading policy, promotion approvals, faculty conflict detection, content approval, institute analytics and authenticated UAT. |
| K | Draft/publish institution announcements, authenticated support ticket creation/rate limits, staff resolution, guardian–teacher messaging with verified current relationships and MFA; existing registration verification/recovery retained | Configure transactional delivery, validate email/recovery delivery, push consent and opt-out, class reminder delivery/retries, message moderation and escalation; actual end-to-end role testing. |
| L | Explicit grants, RLS, database MFA, no payment writes by browsers, tenant denial, current guardian links, message throttling, no-store private records; security advisor reviewed | Enable leaked-password protection if available in project configuration; wider abuse prevention/auth throttling, storage/export and security testing, formal child privacy review. |
| M | Foreign-key index coverage improved, stateless health endpoint, documented staging/rollback/backup plan, bounded load smoke script | Actual isolated staging and credentials, encrypted backups and restore drill, external uptime/alert integration, measured recovery objectives and CDN/performance testing. |
| N | Automated regression and smoke checks, explicit acceptance register | Actual role UAT, real device and cross-browser coverage, WCAG audit, representative load, legal review, consent and controlled beta go/no-go. |

## Deploy order
1. Apply `supabase/launch-infrastructure.sql`, `launch-indexes.sql`, `launch-communications.sql`, then `launch-communications-grant.sql` and `launch-report-cards.sql` in that order using migration management. These are additive changes already applied to the connected EduCore project; do not reapply there.
2. Run `supabase/tests/launch-infrastructure-transaction.sql` on the intended database using an authorized test session. It creates ephemeral fixtures and deliberately rolls back; do not use real learner accounts.
3. Run `npm run verify`, `npm run test:unit`, and `npm run cf:build` with public project configuration; run `npm run test:browser` against the compiled app.
4. Deploy approved Git commit through Cloudflare. Verify Home and Study navigation, private records authentication, `/api/health` and existing routes. The health endpoint checks application liveness only, not database availability or provider service health.
5. For rollback, redeploy the previously verified worker version/commit. Keep additive tables and migration history intact; never drop records as an application rollback. Review new records before disabling a feature used by active institutions.

## Provider and environment gates
- No real keys in Git, no shared test/live secrets; use isolated staging Supabase project and Cloudflare worker, separate accounts and synthetic fixtures. Never copy production learner records into staging unredacted.
- Razorpay test adapter in `src/lib/payments/razorpay-test.mjs` requires `EDUCORE_PAYMENT_MODE=test`, a test-only key ID, secret and dedicated webhook secret. It is a server-side helper, not a connected checkout or production settlement route. Do not set any live credentials. Provider docs: https://razorpay.com/docs/api/orders/create/ and https://razorpay.com/docs/webhooks/validate-test/.
- Before payment activation: provider reconciliation, immutable event IDs, captured-payment/order/amount matching, idempotent entitlement, refund/cancellation settlement, test negative cases and tax/receipt review. Current institution-issued fee statements do not represent a tax invoice or payment receipt.
- Supabase Auth verification/recovery requires a configured mail sender and approved redirect origin. Confirm deliverability with dedicated test accounts, not real student addresses.
- Configure external monitoring against liveness and separate authorized data-read readiness checks; on repeated failure notify the named incident responder. No external alert endpoint is configured in this release.
- Verify managed backup retention in Supabase dashboard. Export encrypted logical backup where permitted to restricted storage, restore into isolated staging, verify schema, RLS, migration history, row counts and synthetic login; record actual elapsed recovery time and data loss. Proposed RTO 4h/RPO 24h require measured evidence and owner approval. Never restore over production during test.

## Controlled acceptance
- No beta invitation or payment collection until the corresponding go/no-go items are approved.
- Staff verify grade/report policy, financial statements and guardian authorization. Privacy lead reviews minors' accounts, disclosures, data retention, deletion, moderation, incident reporting and consent. Policy pages remain drafts pending legal approval.
- QA verifies account-specific role flows, keyboard/focus, assistive technology, responsive layout, browser matrix and representative concurrency.
- Run `node scripts/launch-smoke.mjs` with a local compiled app or an explicitly isolated staging origin. This smoke check is intentionally limited and not evidence of production capacity.
- Record evidence and named accountable owner for each remaining gate before launch.

## Security advisory
The linked database reported leaked-password protection disabled. Provider configuration must be reviewed: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection. Foreign-key index coverage warnings were addressed; other RLS performance and unused-index findings need measurement and review before removal.

Report-card follow-up: additive migration applied, versioned snapshots use recorded results only; teacher draft, administrator publication, superseded version withdrawal and guardian denial after revocation verified in rollback fixture. No promotion decision or formal grade policy inferred. TypeScript and full OpenNext build passed.
