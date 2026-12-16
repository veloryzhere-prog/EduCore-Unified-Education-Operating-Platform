# Local foundation setup
1. Install supported Node.js LTS (22+; 24 preferred), Git.
2. Clone repository. Copy .env.example to .env.local and set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from the EduCore project API settings. This key is publishable, never use a secret/service-role key in browser configuration.
3. Run npm install, npm run typecheck, npm test, npm run build, npm run dev. Commit generated package-lock.json only after successful dependency resolution. Review npm audit and lockfile.
4. In Supabase Authentication URL settings: localhost:3000 and exact /auth/callback redirect, Google provider enabled. Google redirect: https://akohgvcktixfjlixonof.supabase.co/auth/v1/callback. Add exact HTTPS staging origin to APP_ORIGIN and redirect allowlist when deploying.
5. Sign in with an approved Google test account. Expect Access awaiting approval. The auth trigger creates a profile, but no organization membership or role is granted. Do not assign roles until owner identity is confirmed. Privileged MFA enrollment and verification source is present; actual verification is a launch gate.
6. Current database SQL at supabase/foundation.sql, supabase/privileged-mfa.sql and supabase/restrict-event-trigger.sql is already applied to development; do not rerun on this project. Follow migration history for further changes.
No external services, domains or paid resources are created by the application.
