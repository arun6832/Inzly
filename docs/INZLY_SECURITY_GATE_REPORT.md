# Inzly security gate report

**Date:** 15 December 2026
**Status:** IN PROGRESS — no product-owner approvals or authorized non-production project configuration were provided in this cycle.

## Decisions requiring product-owner approval

| Area | Decision needed |
|---|---|
| Profile data | Approve public profile fields, private fields, and whether public/private user data must use separate documents. |
| Idea visibility | Approve public, restricted and investor visibility/read audiences, including linked problem and metadata exposure. |
| Catalyst | Decide whether Catalyst is a label or privileged entitlement; if privileged, define verification source, expiry, revocation and who may grant it. |
| Collaborators | Decide read/discuss/edit/version/invite rights, member removal and revocation behavior. |
| Requests | Decide whether access and collaboration requests stay separate, who may create/cancel/decide them, duplicates, expiry and exact approval grant. |
| NDA | Product/legal approval of agreement text/version, acknowledgement evidence, retention, and whether acknowledgement gates reads. |
| Chats | Approve pair/group behavior, roster expansion/removal, retained history and whether removed members lose future reads. |
| Moderation/reporting | Define question/answer/comment moderation and edit/delete rights, voting semantics, moderator roster, reporter visibility, appeals and retention. |
| Storage | Approve attachment types, maximum size, download visibility/token behavior, and deletion lifecycle. |
| Account deletion | Approve treatment of collaborative ownership, authored contributions, personal data, related records and retained audit evidence. |

Recommendations in `INZLY_SECURITY_DECISIONS.md` are proposals only; none is treated as approved.

## Technical work possible after approval

- Translate approved collection decisions into default-deny Firestore and Storage Rules.
- Separate public/private profile and idea content where document-level reads cannot safely hide fields.
- Implement trusted Catalyst entitlement and auditable owner/requester/collaborator/moderator workflows.
- Enforce chat membership/sender identity and storage path/type/size constraints.
- Add unique save/vote/request records, single approval transitions, membership revocation, and deletion retention workflows after canonical identities and lifecycle choices are fixed.

These actions also require confirmed current data shapes. Client validation is not an authorization boundary.

## External Firebase configuration required

- An authorized non-production Firebase project and Auth test accounts.
- Sanitized deployed Rules and index requirements supplied by an authorized operator for comparison; do not inspect production from this workspace.
- Firebase CLI, compatible Java runtime, Rules unit-testing package, emulator configuration and CI emulator job.
- Reviewed index definitions based on actual query shapes.
- CI environment that can run emulators. No supported CI run was available here.

## Current gate

Phase 3 Rules implementation is **BLOCKED**. No Firebase Rules or indexes were created, no project was selected or contacted, and no credentials or environment-variable values were read. Phase 4 contracts for unresolved vote ledgers and other policy-dependent shapes remain pending confirmed field contracts; a source-backed problem write contract is implemented, but the requested cross-collection set remains IN PROGRESS. No migration was performed. Phase 5 identity/idempotency workflows remain pending decisions about keys, duplicate semantics and revocation. Current verification: Vitest 49/49, TypeScript pass, ESLint 0 errors/0 warnings, production build pass. These are local checks only.
