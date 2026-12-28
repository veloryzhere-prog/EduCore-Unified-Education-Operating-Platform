# Local foundation setup
1. Install supported Node.js LTS (22+; 24 preferred), Git.
2. Clone repository. Copy .env.example to .env.local and set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from the EduCore project API settings. This key is publishable, never use a secret/service-role key in browser configuration.
3. Run npm install, npm run typecheck, npm test, npm run build, npm run dev. Commit generated package-lock.json only after successful dependency resolution. Review npm audit and lockfile.
4. In Supabase Authentication URL settings: localhost:3000 and exact /auth/callback redirect, Google provider enabled. Google redirect: https://akohgvcktixfjlixonof.supabase.co/auth/v1/callback. Add exact HTTPS staging origin to APP_ORIGIN and redirect allowlist when deploying.
5. Sign in with an approved Google test account. Expect Access awaiting approval. The auth trigger creates a profile, but no organization membership or role is granted. Do not assign roles until owner identity is confirmed. Privileged MFA enrollment and verification source is present; actual verification is a launch gate.
6. Current database SQL at supabase/foundation.sql, supabase/privileged-mfa.sql and supabase/restrict-event-trigger.sql is already applied to development; do not rerun on this project. Follow migration history for further changes.
No external services, domains or paid resources are created by the application.


## Institution member invitations

The Administration → Memberships & access invitation form is available to an MFA-verified institution owner. It sends a Supabase Auth invitation only; it does **not** create an organization membership or grant a role. After the person accepts, verify their Auth user ID and have the owner grant the approved institution role separately.

Configure the server-only `SUPABASE_SECRET_KEY` (preferred `sb_secret_...`) as a Cloudflare Worker secret. The legacy `SUPABASE_SERVICE_ROLE_KEY` is accepted for existing deployments. Never use a `NEXT_PUBLIC_*` variable for this value. Configure `APP_ORIGIN` as the exact HTTPS application origin and add the matching callback/redirect URLs to Supabase Auth.

For the server-side PKCE/SSR session flow, customize the Supabase **Invite user** email template to use the token-hash callback rather than a browser-fragment session link:

```html
<a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=invite&next=%2Fhome%3Fnotice%3Dinvite-accepted">
  Accept your EduCore invitation
</a>
```

Set the Supabase Auth **Site URL** to the same application origin as `APP_ORIGIN`. The callback validates `type=invite`, verifies the one-time token with Supabase Auth, establishes the SSR session, and returns the invited person to Home. The invite's `redirectTo` is `/home?notice=invite-accepted`; that URL must be included in the project's allowed redirect URLs. Configure and test the invite email sender/template in an isolated test account before relying on delivery. If the secret key, origin, allowed redirect or email template is missing, the feature remains safely disabled or the invitation fails without granting access.


## Optional Gemini Study Assistant

The `/ai` page keeps EduCore lesson-library search available without an external provider. To enable its optional tutor, first apply `supabase/ai-study-assistant.sql` to the EduCore database and run `supabase/tests/ai-study-assistant-transaction.sql` with an isolated synthetic test session. Then configure the following as **server-only Cloudflare Worker secrets/variables**: `EDUCORE_AI_ENABLED=enabled`, `GEMINI_API_KEY`, and optionally `EDUCORE_AI_MODEL` (defaults to `gemini-3.8-flash`), `GEMINI_PROJECT_ID` (or `GOOGLE_CLOUD_PROJECT`) and `GEMINI_LOCATION=global`. Never prefix the key with `NEXT_PUBLIC_`.

The app sends bounded, structured conversation steps to Google's Gemini Interactions API from a server action, uses the `x-goog-api-key` header and explicitly sets `store: false` so the Interactions API does not retain the conversation state. It applies per-account request limits (four per minute and sixty per day) through a database function. EduCore does not store conversation text. The tutor discloses that prompt text is sent to Google; do not enter names, contact details, passwords or private student records. Provider/model access, Google's API terms, billing/quotas and a synthetic request round-trip must be checked by the operator before enabling it. Without the flag, key or quota migration, the site remains in lesson-search-only mode.
