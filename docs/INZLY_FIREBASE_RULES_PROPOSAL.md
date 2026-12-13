# Firebase Rules proposal (not deployable rules)

**Status: BLOCKED pending policy and schema approval.** No `firestore.rules`, `storage.rules`, Firebase deployment config, Firebase CLI, Java runtime, or `@firebase/rules-unit-testing` package is available in this workspace. Rules are not drafted as executable policy because a permissive guess could expose private ideas, messages, or personal data. No emulator or production database was contacted.

## Proposed authorization matrix

| Resource | Proposed read boundary | Proposed write boundary | Product-owner decision required |
|---|---|---|---|
| `users/{uid}` | User reads self; public profile reads only an explicitly approved public field set. Firestore cannot safely redact fields from one readable document, so public/private profile split may be needed. | Self may edit allowlisted profile fields; server-only fields (mode entitlement, trust/reputation, email verification, reports) are immutable to clients. | Public fields, profile visibility, persona editability, and which fields are server-owned. |
| `ideas/{id}` | Public ideas readable by all; restricted ideas owner + approved collaborators/access grantees; investor ideas only verified Catalyst entitlement plus NDA if product requires. | Create authenticated owner; update/delete owner with immutable ownership and valid field/status transitions. | Whether investor/restricted content and metadata share a document; Catalyst verification; collaborator rights; status lifecycle. |
| `ideas/{id}/versions/{versionId}` | Inherit parent idea visibility; no broader read than parent. | Created only by parent owner or approved mutation service; snapshots immutable after creation. | Whether collaborators can create snapshots; retention and delete behavior. |
| `problems/{id}` | Public/open problem read; owner can read private drafts if drafts exist. | Authenticated creator; immutable `userId`; valid status transition by owner/moderator. | Draft visibility, solved transition permission, moderation workflow. |
| `savedIdeas/{id}` | Owner identified by `userId` only. | Owner creates/deletes own save; prevent userId spoofing and constrain fields. | Deterministic ID/key policy and behavior when target idea is deleted/private. |
| `likes/{id}` | Public count/records only if product intends visible liker identities; otherwise aggregate/server projection. | One record per user+idea; owner identity immutable. | Are likes public? Should counters be trusted client writes or server-maintained? |
| `comments/{id}` | Same visibility as referenced idea; public comment display only for public ideas. | Authenticated author creates; edit/delete author or moderator; no spoofed userId/ideaId. | Edit window, moderation, reaction schema, deletion policy. |
| `questions/{id}` | Same as parent idea. | Authenticated author creates; author/moderator updates; votes must be per-user records or server-mediated. | Voting rules and whether owner may hide/remove questions. |
| `answers/{id}` | Same as parent question/idea. | Authenticated author; image path must match answer/question; vote ledger required to prevent duplicates. | Answer editing/deletion and attachment limits/types. |
| `chats/{id}` | Only listed participants. Participant list immutable to clients except approved membership workflow. | Create only with exactly two authorized participants or approved membership set; parent summary must correspond to a real message. | Group chats, team expansion, leaving/removal, system message identity. |
| `chats/{id}/messages/{messageId}` | Participants only. | Participant creates with `senderId == request.auth.uid`; immutable message fields after send except moderation workflow. | Editing/recall, system messages, attachment support and retention. |
| `collaborationRequests/{id}` | Requester and idea owner; possibly approved team members. | Requester creates once; requester may cancel pending; owner alone approves/rejects; status transitions constrained. | Duplicate identity key, reconsideration, team membership effects and revocation. |
| `access_requests/{id}` | Requester and idea owner. | Requester creates once; owner decides; requester cannot set decision status. | Relationship to collaboration requests and what approval grants (metadata/content/team). |
| `nda_acceptance/{id}` | User and idea owner/server, minimal fields. | User may acknowledge only current agreement version; immutable acceptance evidence. | Actual agreement text/version, jurisdiction, retention, whether it gates reads. Soft NDA is not a confidentiality guarantee. |
| `reports/{id}` | Reporter and authorized moderation service/team; reported user cannot read reporter identity unless policy mandates. | Authenticated reporter creates; no client update/delete; moderation writes through trusted backend. | Moderators, retention, appeal/access policy. |
| `idea_views/{id}` | Owner/analytics service only; avoid exposing viewer identity publicly. | Authenticated or privacy-preserving event service; rate/abuse controls. | Anonymous views, retention, aggregation and user visibility. |
| Storage `answers/{questionId}/{file}` | Same visibility as answer/question; avoid public token leakage for restricted content. | Authenticated answer owner; UID/answer path binding; MIME allowlist and size limit enforced by rules/server. | File formats, maximum size, public vs tokenized URL behavior, deletion cascade. |

## Required implementation sequence after approval

1. Obtain approved deployed-rule export and sanitized document-shape samples from a non-production Firebase project.
2. Resolve the decisions above and confirm field ownership/current legacy shapes.
3. Add version-controlled rules and emulator config; default deny first, then explicit matches.
4. Add `@firebase/rules-unit-testing` and Firebase CLI/Java in a controlled development environment. Test unauthenticated, owner, participant, approved collaborator, Catalyst entitlement and cross-user cases.
5. Run emulator tests in CI; review indexes and migration compatibility; deploy only through the separately authorized release process.

## Items specifically requiring product-owner approval

- Public profile field boundary and separation of private fields.
- Catalyst verification source and entitlement lifecycle.
- Public/restricted/investor idea and linked-problem access, including collaborator access inheritance.
- Whether accepted collaborators can edit ideas, create versions, add team members, or only discuss.
- Collaboration/access-request state transitions, duplicates, cancellation and revocation.
- NDA wording/version and whether it is a UX acknowledgement or actual access gate.
- Comment/question/answer moderation, voting semantics, and who can edit/delete.
- Report visibility, moderation roles, appeals and retention.
- Chat membership changes, system messages, deletion and message retention.
- Storage visibility, MIME types, size caps and attachment lifecycle.
- Account deletion versus retention/anonymization of collaborative contributions and audit records.

Until these decisions and a safe emulator setup are available, collection-level rules remain **BLOCKED**, not implicitly permissive.
