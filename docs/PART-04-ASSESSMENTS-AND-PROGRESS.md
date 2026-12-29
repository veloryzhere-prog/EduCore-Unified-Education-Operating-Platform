# EduCore Part 04 — Assessments, practice and progress

- Shared state rules distinguish available, upcoming, closed, active, elapsed, submitted and malformed examination windows. Server authorization and exam RPCs remain unchanged.
- Assessment history retains status and search filters; unscored submissions are excluded from averages, including null score states. Negative marks remain visible.
- Account learning progress uses source availability, validated current-catalogue lesson IDs and IST month boundaries. Duplicate and invalid records do not inflate the chart.
- Independent practice links to original timed sample assessments and custom question sets. Device-local records remain separate from institution-issued results; failed local bookmark writes do not display a new saved state.
- QA previews are gated and fictional. Tests cover exact deadline boundaries, malformed timing, unavailable data, negative results, search continuity, and local practice routes.
- No schema, policy, exam RPC or production configuration changes.
