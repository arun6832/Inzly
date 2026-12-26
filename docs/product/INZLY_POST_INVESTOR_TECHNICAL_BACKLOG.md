# Inzly post-investor technical backlog

This backlog preserves the canonical product approval register. It does not approve new policy or expand any existing approval.

## P0 foundations

1. Obtain an explicitly authorized loopback emulator or staging environment with a named nonproduction boundary, permitted services, synthetic account provisioning, and reset permissions.
2. Confirm Firestore data shapes, ownership, query patterns, and public/private projections against approved product decisions. Define default-deny Rules and test every allow and deny in the emulator before connecting UI flows.
3. PA-01/PA-02: finish trusted Catalyst verification/revocation and public profile field/projection details before restricted content or profile exposure work.
4. PA-03/PA-04: confirm linked-resource visibility inheritance, collaborator membership lifecycle, and revocation behavior, including existing listeners and cached clients.
5. PA-05: preserve the approved distinction between access and collaboration requests and the approved retry-after-rejection behavior. Resolve remaining creator/canceller/decision authority, active-request concurrency, expiry, exact grants, retries, and legacy duplicate handling before lifecycle implementation.
6. PA-07: keep direct chat independent; resolve trusted team roster authority, live listener/cache handling on revocation, re-invitation, retention/audit, and group ownership before team-chat claims or implementation.

## Policy-dependent work

- **PA-08 voting/moderation/appeals:** partially approved. Before implementation, resolve remaining vote identity visibility and trusted count projection, historical scalar count treatment, moderator governance, report/evidence details, appeal edge cases, and notification/retry behavior. Keep vote ledger/counters separate from the broader moderation workflow.
- **PA-09 uploads/storage:** NOT STARTED. Obtain explicit file type, size, visibility/token, access, and retention policy before enforcement or upload work.
- **PA-10 account deletion/retention:** NOT STARTED. Approve deletion, shared-work handling, retention, legal hold, and resumable failure behavior before changing deletion workflows or data.

## Verification and release work

After the nonproduction gates are met, add focused positive and negative emulator tests for each implemented rule; add Playwright only against isolated fixtures and keep mocked, emulator, staging, and production evidence separate. Capture desktop/mobile UX at 360, 390, 768, 1024, and 1440 px. Create a no-deploy CI workflow only when it can run safely and deterministically. Keep package/tool versions compatible with the supported Node runtime and triage the install audit findings as a separate dependency review; do not apply bulk fixes without impact analysis.

Production verification remains a separately authorized activity and must not be inferred from local checks, UI behavior, emulator results, or CI.
