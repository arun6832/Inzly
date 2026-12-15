# Inzly security decisions and non-production readiness

**Status: IN PROGRESS — approval required before executable Firestore or Storage Rules.** This record describes source behavior and unresolved product policy; it is not authorization policy. No production Firebase project, credentials, or private user data were accessed.

## Decisions requiring product-owner input

| Decision | Current observed implementation | Risk if unresolved | Choices | Recommended default | Approval mandatory? |
|---|---|---|---|---|---|
| Public vs private profile fields | `users/{uid}` is read by profile, search, map, feed and leaderboard; same document contains identity/profile fields and mutable mode. | Firestore rules cannot redact selected fields from a readable document; private fields may leak. | Split public/private docs; expose only an allowlisted public projection; make profiles private. | Separate public profile projection from private account/entitlement fields. | Yes |
| Public/restricted/investor idea visibility | Client filters and detail UI hide some fields; no Rules are present. | Direct SDK reads can bypass UI; investor/private content may leak. | Public only; owner + approved members for restricted; Catalyst gated investor content; separately split metadata/content. | Default deny restricted/investor; trusted server entitlement and separate private content. | Yes |
| Catalyst verification and entitlement lifecycle | Signup/profile UI writes `mode`; consumers treat it as Catalyst. | Any user may self-grant privileged access. | Self-declared badge only; verified external review; paid entitlement; time-bound verified claims. | Treat mode as display preference only; privileged entitlement server-managed, expiring and revocable. | Yes |
| Owner/requester/collaborator permissions | UI checks owner/requester; request and collaboration writes are direct client Firestore. | Forged IDs/status changes can approve or access content. | Owner-only decisions; requester cancel pending; collaborator scoped actions; backend-mediated transitions. | Owner decides; requester creates/cancels own pending request; collaborator gets least privilege. | Yes |
| Collaborator edit/version/invite rights | Team UI and idea refinement exist; authoritative role enforcement absent. | Collaborators may overwrite owner content or expand access. | Read/discuss only; edit content; create versions; invite members; owner approval for each. | Discuss only initially; owner alone edits/versions/invites until separately approved. | Yes |
| Access/collaboration request relationship | Separate `access_requests` and `collaborationRequests` collections and UI flows exist. | Duplicate/conflicting grants and unclear approval scope. | One unified request; distinct grants; access request may also invite; approval expires. | Keep distinct; explicitly scope access grant and avoid implicit team membership. | Yes |
| Soft NDA acknowledgement | `nda_acceptance` records exist; modal acknowledgement has no proven read gate. | Users may mistake acknowledgement for a legal NDA or assume access is enforced. | UX acknowledgement only; versioned legal agreement; optional pre-access gate. | Versioned acknowledgement and timestamp; do not claim legal protection or grant access by itself. | Yes (product/legal) |
| Chat membership/group expansion/removal/revocation | Client reads chats and messages; group expansion and removal policy not established. | Nonmembers may read; removed users may retain access or history. | Fixed pairs; owner-managed groups; unanimous expansion; immediate revocation; retain historical messages. | Explicit participant roster; only trusted workflow changes it; revoke future reads on removal; retention decision separate. | Yes |
| Question/answer moderation and voting | Client creates questions/answers and votes; moderation and unique-vote semantics unresolved. | Abuse, duplicate votes, unsafe content, manipulated counts. | Author edit/delete; owner moderation; staff moderation; one vote per user; public voter list or aggregate only. | One server/rules-enforced vote per user; aggregate counts; author can edit own; moderator can hide with audit. | Yes |
| Reports/moderators/retention | Client creates reports; no moderation queue/verified moderator roster found. | Reporter identity exposure, unreviewed reports, arbitrary privileged access. | Reporter + designated moderators only; fixed retention; appeal flow; delete after resolution. | Trusted least-privilege moderator roster; reporter can read own status; retain minimal audit per approved schedule. | Yes |
| Storage attachments | Question answers upload images; type/size/path enforcement not verified. | Malicious or oversized files and public token URL leakage. | Image-only; selected docs; limits by plan; public or authenticated download. | Images only initially, strict size cap selected before rules, path bound to answer and parent visibility. | Yes (limits/visibility) |
| Account deletion/collaborative ownership/audit | Profile deletion removes some idea docs and Auth user; related records/subcollections/storage may remain. | Orphans, lost shared work, privacy/retention violations. | Transfer ownership; retain anonymized contributions; cascade delete; tombstone account; retain minimal audit. | Explicit transfer or owner removal for shared work; delete personal data where required and retain only approved minimal audit. | Yes (product/legal) |

## Non-production Firebase setup checklist

No project ID, credential, or environment value is specified here. Use a separately approved non-production project and non-sensitive test accounts only.

- [ ] Product owner approves the decisions above and a canonical collection/field matrix.
- [ ] Authorized operator supplies a sanitized export of currently deployed Firestore and Storage Rules for comparison; do not use production as a test target.
- [ ] Create/identify a non-production Firebase project through the normal owner process; keep project ID in local operator configuration, not this document.
- [ ] Confirm Firebase Auth providers and test-user setup in that non-production project.
- [ ] Add reviewed `firestore.rules`, `storage.rules`, and `firebase.json` only after policy approval; default deny and explicit collection matches.
- [ ] Install/pin Firebase CLI and `@firebase/rules-unit-testing` as development dependencies after toolchain approval.
- [ ] Install Java runtime supported by the selected Firebase Emulator Suite version; document version in CI image.
- [ ] Configure local Firestore, Auth and Storage emulators with non-production-only settings. Ensure tests fail closed if emulator host is missing; never point tests at production.
- [ ] Add indexes from observed query requirements and validate them with emulator/test fixtures.
- [ ] CI starts emulators, runs Rules tests and tears them down; CI has no production credentials.
- [ ] Cover unauthenticated, owner, requester, collaborator, Catalyst, moderator and cross-user cases plus Storage MIME/size/path checks.
- [ ] Record source, unit, emulator, browser and production verification separately. Production verification requires separately authorized release work.

## Existing route compatibility note

`src/app/user/[username]/page.tsx` is the canonical profile route. `src/app/user/[username/]/page.tsx` is a separate malformed sibling generated as `/user/[username/]`; it has a distinct older profile implementation and omits the canonical owner's edit/delete actions. `src/app/messages/[chatId]/page.tsx` is canonical; `src/app/messages/[chatId/]/page.tsx` is separately generated as `/messages/[chatId/]` and has a distinct chat page. Navbar references canonical `/messages`; chat links use canonical `/messages/{chatId}`. No consolidation/deletion is authorized until route behavior, inbound navigation, and compatibility redirects are mapped.

## Work record

- **SEC-DEC-01 | P0 | IN PROGRESS.** Root cause: Rules cannot be authored safely until field visibility, entitlement and relationship policy are decided. Files: this record. Tests: none (policy artifact). Verification: source-reviewed against security audit and Rules proposal. Dependencies: product-owner approvals and approved non-production Firebase configuration.
