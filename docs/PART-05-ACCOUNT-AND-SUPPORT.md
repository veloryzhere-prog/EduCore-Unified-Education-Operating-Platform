# EduCore Part 05 — Account, support and integration

- Account security is an authenticated view of verified email and linked mobile number, authenticator state and session assurance; local and global sign-out use the existing trusted auth actions. Global sign-out requires a confirmation.
- Settings distinguish browser motion preferences, saved account email reminders and separate push permissions. No mobile linking flow or recovery method is represented as operational unless available.
- Class notifications use active authorized student memberships, MFA where required, and exact organization/batch enrolment pairs. Failed queries display an unavailable state; the notification shortcut does not display fictitious unread counts.
- More and Ask distinguish unavailable records from an empty course list, and expose institution-scoped support destinations. Public help has searchable articles and honest live-contact configuration messaging.
- New help and security previews are gated in production and use fictional or no account data. No database migration, RLS change, provider configuration or production credentials changed.
- The progress UI integration test now reads the actual extracted component, retaining its assertion of shared Card, Progress and Empty primitives.
