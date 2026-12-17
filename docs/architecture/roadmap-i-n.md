# Preserved Parts I–N — launch roadmap
[Master index](README.md) · **Implementation initiated with user approval.** See [implementation and remaining acceptance gates](launch-implementation.md). The original scope below is preserved; it is not a completed checklist. Parts A–H remain in place. Keep this scope unchanged unless the user approves a revision. The four-OS architecture is a prerequisite design track, not a replacement for this backlog.

## I — Commercial infrastructure
- Payment gateway integration
- Real purchases and batch enrollment
- Subscription management
- Coupons, invoices, refunds and cancellations
- Parent fee ledger and payment history
Gate: provider configured with separate test/live controls; trusted event verification and settlement, idempotent order/entitlement, reconciliation, authorized refunds, actual receipt/balance, negative E2E. Demo never represented as live.

## J — Complete academic operations
- Advanced gradebook and report cards
- Student admission and promotion workflows
- Faculty scheduling
- Institute-level analytics
- Academic content publishing and approval
- Real student, teacher and parent workflow testing
Gate: publication, versioning, grading/attendance integrity, role and tenant tests, documented academic policy, actual signed-in workflow evidence.

## K — Communication infrastructure
- Email verification and password recovery
- Class reminders and announcements
- Push notifications
- Parent–teacher communication
- Student support and ticket management
Gate: verified provider delivery, preferences/consent as applicable, scoped recipient authorization checked at send, retries, moderation and support resolution.

## L — Security and data protection
- Database permission and tenant-isolation audit
- Account security and MFA verification
- Rate limiting and abuse prevention
- Student privacy and child safety
- Payment security
- Vulnerability testing
Gate: remediate known leaked-password protection warning, verify MFA, permission negative cases, scoped storage/cache/search/exports, threat model and approved policies; no claim of formal compliance without review.

## M — Production infrastructure
- Automated backups and restoration testing
- Error monitoring and uptime alerts
- Database performance optimization
- CDN and caching optimization
- Development, staging and production environments
- Disaster recovery and deployment rollback
Gate: actual restore drill and recovery objectives, measured health and alert delivery, isolated credentials/data, repeatable deploy and rollback.

## N — Final quality assurance and launch
- Comprehensive UI and UX audit
- Desktop, tablet and mobile testing
- Cross-browser compatibility
- Accessibility testing
- Concurrent-user load testing
- Legal policy review
- Controlled beta launch
- Final production acceptance
Gate: approved acceptance checklist, actual authenticated role UAT, performance/load and accessibility audit, legal approval, incident ownership and beta go/no-go. Do not publish real legal assurances or accept payments before corresponding approval.

## Dependency and intentional pause
```mermaid
flowchart LR
 A[Existing A-H] --> B[Four-OS architecture review]
 B --> I[Part I]
 I --> J[Part J]
 J --> K[Part K]
 K --> L[Part L]
 L --> M[Part M]
 M --> N[Part N]
 N --> P[Production launch after go/no-go]
```
Security, privacy, accessibility and resilience constraints apply from the beginning of every implementation; dedicated L/M/N verification is not permission to postpone secure design. No provider purchases, secrets, account grants, deployments or roadmap implementation performed by the architecture documentation pass.
