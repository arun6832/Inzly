# Core integrity implementation designs

**Status: NOT STARTED for writer changes.** This document records source-derived current shapes and candidate designs only. Each proposal requires explicit product/schema approval before production-facing writers or Rules change. No migration is included.

## 1. Deterministic save records

- **Existing schema:** `savedIdeas/{autoId}` with `userId`, `ideaId`, `createdAt`; home and detail perform query-then-add. Legacy random IDs exist or may exist.
- **Proposed schema:** preserve the collection and fields; document ID `v1_{encodedUserId}_{encodedIdeaId}` (or a server-calculated stable key if ID length/character bounds cannot be proved). Keep `createdAt` immutable. Validate the caller's Auth UID separately from client input.
- **Duplicate behavior:** same user/idea save is idempotent; second/concurrent save returns existing record. Unsave deletes only that user's relation. Rendering deduplicates historical random-ID rows by `(userId, ideaId)`.
- **Legacy compatibility:** read current random-ID rows; before cutover, define whether to leave duplicates, reconcile counts, or run a separately approved migration. Do not assume a new deterministic row removes old duplicates.
- **Transaction:** transaction reads deterministic document then writes only if absent; concurrent writes contend on the same path. A preliminary query alone is not atomic.
- **Rules:** authenticated `userId == auth.uid`; ID must equal the approved deterministic encoding; create only; immutable ownership/relation fields; delete own; never trust supplied UID. Rules cannot discover duplicate random-ID legacy docs.
- **Tests:** same relation twice; concurrent create; another user forged UID; forged deterministic ID; delete own/other; legacy duplicates render once; restore/re-save behavior.
- **Approval:** PENDING — decide ID derivation, restore behavior, and legacy duplicate/count treatment.

## 2. Per-user question and answer vote records

- **Existing schema:** question/answer documents have scalar `upvotes`; UI increments the scalar directly. No vote ledger writer or existing voter identity is present in source evidence.
- **Proposed schema:** separate `questionVotes/{questionId}_{uid}` and `answerVotes/{answerId}_{uid}` records with `{targetId, userId, value: 1, createdAt}`; one immutable upvote per user/target. Store counts as trusted projections or compute with aggregate queries. The collection names/paths are proposals, not approved schema.
- **Duplicate behavior:** one vote per UID per target. Repeat is idempotent; changing/removing votes is a separate product decision.
- **Legacy compatibility:** historical `upvotes` counts have no voter identities. Do not fabricate ledger rows or reset counts silently. Decide whether legacy counts remain a baseline, are recomputed after a cutover date, or are visibly separated.
- **Transaction:** a trusted server operation/transaction creates the unique vote and updates an approved counter projection atomically. Client-only scalar increments are not authoritative. If aggregate count queries are selected, define read cost/latency and remove competing scalar writes.
- **Rules:** create only for `request.auth.uid`, immutable target/user/value, parent target exists and is readable; clients cannot write aggregate counters. Vote removal/change follows approved semantics.
- **Tests:** duplicate and concurrent vote; foreign UID; absent/hidden parent; forged counter; target deletion; legacy scalar read; vote removal/change only if approved.
- **Approval:** PENDING — approve upvote-only vs toggle/change, visibility of voter identities, counter model, and legacy count treatment.

## 3. Duplicate collaboration-request prevention

- **Existing schema:** `collaborationRequests/{autoId}` fields include `ideaId`, `requesterId`, `creatorId`, `status`, `message`, `createdAt`, `updatedAt`; two UI surfaces decide requests. No uniqueness key exists.
- **Proposed schema:** keep collection/fields and use deterministic `ideaId_requesterId` for the single active request, with immutable requester/idea IDs and owner-derived `creatorId`. If repeat attempts must be auditable, use an approved attempt ID/history design instead of overwriting terminal history.
- **Duplicate behavior:** one pending request per requester/idea. Duplicate submit returns existing pending request. Rejected/withdrawn/expired retry behavior is PENDING product choice.
- **Legacy compatibility:** query existing random-ID rows and collapse duplicate pending rows in display; do not auto-delete or pick a winner without an owner-approved rule.
- **Transaction:** transaction reads the deterministic request and idea; only creates if no active request. Request creation and any corresponding status/audit write must be atomic.
- **Rules:** authenticated requester creates for self; `creatorId` must match trusted parent owner; requester cannot set terminal status; only owner/approved workflow decides; immutable identity fields.
- **Tests:** same request twice/concurrent; foreign requester; forged creator; duplicate legacy requests; retry after each terminal status; owner decision race.
- **Approval:** PENDING — approve one-lifetime vs retryable request lifecycle and whether terminal attempts are retained.

## 4. One collaboration approval lifecycle

- **Existing schema:** Dashboard and `TeamManagement` both directly update `collaborationRequests.status`; approval also creates/gets a chat and sends a welcome message in follow-up writes. There is no canonical team-membership record.
- **Proposed schema:** one trusted `approveCollaborationRequest(requestId)` operation; request remains the audit record. Operation verifies pending state and owner, creates `ideaMembers/{ideaId}_{memberUid}` with `{ideaId, userId, role, status, grantedBy, grantedAt}`, then marks request approved. Rejection uses the same transition service. Keep the current request collection path.
- **Duplicate behavior:** repeated same decision is idempotent; conflicting terminal decisions fail. At most one active membership per idea/user.
- **Legacy compatibility:** approved old requests do not prove current membership until an approved reconciliation policy says they do. Existing chats/welcome messages are preserved.
- **Transaction:** transaction reads request, idea and membership; atomically updates request + creates membership. Chat side effects must either be included in the transaction under a deterministic chat ID or be an idempotent outbox/task after commit.
- **Rules:** clients cannot approve/reject or create membership directly; trusted server verifies owner. Membership grant/revoke fields server-owned. All queries need indexes approved against actual usage.
- **Tests:** owner/requester/stranger decisions; double approval; conflicting rejection; missing parent; member already active; injected side-effect failure/retry; former membership behavior.
- **Approval:** PENDING — approve who may decide, whether owner may revoke, and whether approval includes chat/content access.

## 5. Team membership and revocation

- **Existing schema:** idea stores owner UID; collaboration requests record requester/creator/status; no authoritative collaborator roster is documented.
- **Proposed schema:** one membership record per `(ideaId, userId)` with `role`, `status: active|revoked`, `grantedBy`, `grantedAt`, optional `revokedBy/revokedAt`. Parent idea remains owner source. No client role grant.
- **Duplicate behavior:** duplicate active grant is idempotent; revocation is idempotent; re-invite after revoke is a new approved grant generation or explicit reactivation (choice required).
- **Legacy compatibility:** do not infer active membership solely from chat participants or old approved requests without product approval and sanitized record evidence.
- **Transaction:** grant/revoke updates membership and request audit atomically; update chat rosters/visibility policy with a transactional or trusted workflow. Define partial failure recovery before implementation.
- **Rules:** derive owner from parent; require current active membership for collaborator reads/writes; deny member self-promotion/invites; revoked members lose future restricted reads immediately if that's the approved policy. Historical message access is a separate approved rule.
- **Tests:** active member, revoked member, removed then re-invited, forged role, self-invite, collaborator trying to add another member, owner and cross-idea isolation.
- **Approval:** PENDING — approve role scopes, revocation effect on content/chat history, re-invite behavior and ownership transfer.

## 6. Message cursor pagination

- **Existing schema:** `chats/{chatId}/messages/{messageId}` has canonical `createdAt`; historical docs may use `timestamp`. The subscriber runs two newest-100 listeners and merges/deduplicates by ID; no older-page cursor exists.
- **Proposed schema:** all new messages use immutable `createdAt`, `senderId`, `text`; preserve reading legacy `timestamp`. Introduce a page API returning chronological messages plus an opaque cursor containing separate canonical and legacy snapshot cursors and the last merged `(timestamp, messageId)` key. Do not change collection paths.
- **Duplicate behavior:** a record present in both listener/query paths appears once by document ID. Equal timestamps order by stable document ID. Sending remains one message per caller action; retry/idempotency key policy requires separate product/system approval.
- **Legacy compatibility:** query canonical and legacy timestamps separately, merge both pages deterministically; null/malformed timestamps go to a documented fallback bucket and must not disappear silently. No backfill in this design.
- **Transaction:** message send already batches message + chat summary. Pagination is read-only; cursor state is client/query state. Any message idempotency key must be part of a separately approved write design.
- **Rules:** every page query remains scoped to active chat membership; sender ID equals Auth UID; no cursor grants access. Rules and composite indexes must support each query.
- **Tests:** page boundaries with ties; mixed timestamp schemas; duplicate IDs; deletes between page reads; new message between pages; participant removed mid-pagination; nonmember and sender spoof attempts.
- **Approval:** PENDING — approve removed-member history access, retention and any send retry/idempotency semantics.
