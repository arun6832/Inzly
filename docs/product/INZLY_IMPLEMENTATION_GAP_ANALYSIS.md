# Inzly Product Approval Register — Implementation Gap Analysis

**Audit date:** 16 December 2026
**Decision source:** `docs/INZLY_PRODUCT_APPROVAL_REGISTER_UPDATED.md`. The requested `docs/product/INZLY_PRODUCT_APPROVAL_REGISTER.md` is absent. The older `docs/INZLY_PRODUCT_APPROVAL_REGISTER.md` says no decisions are approved and is stale relative to the updated register. This audit treats only the explicit statuses in the updated register as approvals.
**Scope:** repository source and tracked configuration discovered in this workspace. No production Firebase, credentials, user data, deployed Rules, Firebase console, or external service was accessed.
**Evidence labels:** **Source-verified** means present in repository code/configuration; it does not prove effective authorization. **Unit-tested** means a local test exercises that code. **Emulator/browser/production verified** are used only when actually run against those environments.

## Executive summary

PA-01 through PA-07 are approved at product-policy level but materially unimplemented or only UI/data-shape partially implemented. PA-08 is partially approved and has the widest gap: the permanent-vote and moderation/appeal policy has no trusted workflow, ledger, moderator boundary, durable notification system, or tests. PA-09 (Storage policy) and PA-10 (account deletion/retention) remain **NOT STARTED** and must not be implemented as policy until the owner decides them.

Repository evidence shows direct browser Firestore/Storage writes, mutable profile fields used for Catalyst access, client-only visibility checks, direct request status updates, sender IDs passed by the client, scalar upvote increments, client-side account deletion, and question image uploads. There are no checked-in `firestore.rules`, `storage.rules`, `firebase.json`, `.firebaserc`, Firebase Functions source, moderator/appeal service, or notification service found. Consequently Firestore and Storage authorization are **NOT VERIFIED**; no security approval can be described as enforced.

No implementation was performed during this audit. No existing source, tests, config, or prior uncommitted work was changed. The only intended changes are this analysis and the companion roadmap.

## Evidence inventory

| Area | Source-verified evidence | Verification boundary |
|---|---|---|
| Profiles and Catalyst | `signup/page.tsx` writes `users/{uid}` fields including `email`, `mode`, bio and country. `user/[username]/page.tsx` queries the same user collection and edits `mode`. Home, map and idea detail read mode/visibility in the client. | No public/private projection, trusted entitlement service, Rules or Emulator verification found. |
| Ideas and requests | `idea/[id]/page.tsx` reads idea records, checks local request/NDA records, and creates access, collaboration, NDA, and report documents. Request states and visibility are acted on in UI. `TeamManagement.tsx` directly updates collaboration request status. | No trusted permission boundary, canonical active membership, server decision operation, or Rules verification. |
| Collaboration and chat | `TeamManagement.tsx` starts a pair chat after approval. `lib/messaging.ts` supports deterministic one-to-one chats, writes messages and summary fields, and listens to the latest 100 canonical/legacy messages. `messages/[chatId]/page.tsx` passes the authenticated UID as `senderId`. | No idea-team chat/group roster, revocation workflow, backend sender derivation, cursor pagination, or Rules verification. |
| Discussion and uploads | `QuestionItem.tsx` subscribes to answers, creates answers and increments scalar question/answer upvotes. Images upload to `answers/{questionId}/{uuid_filename}`; client checks 2 MB and then stores a download URL. | No vote ledger, moderation state/actions, server-enforced MIME/size/path rules, or Storage Rules verification. |
| Reports and account deletion | Idea detail creates `reports` records with reporter, reported user, idea and reason. Profile deletion loops over currently loaded ideas, deletes the user record, then deletes the Auth user. | No report queue/moderator/appeal/notification service. Deletion completeness and retention are not implemented or verified. |
| Backend/security infrastructure | Intelligence API routes use Firebase Admin for their own analysis resource. Repository search found no Firebase Functions source, Firestore/Storage Rules, Firebase config or indexes file. | Intelligence API does not provide authorization for the browser Firestore/Storage paths above. No emulator or production verification. |

The earlier `INZLY_SECURITY_AUDIT.md`, `INZLY_DATA_MODEL.md`, `INZLY_FIREBASE_RULES_PROPOSAL.md` and `INZLY_CORE_INTEGRITY_DESIGN.md` provide corroborating source inventory/design context. Proposals in those files are not treated as additional product approval.

## PA-01–PA-08 status and gap analysis

### PA-01 — Catalyst entitlement — APPROVED

**Status:** Partially implemented in presentation; authorization requirement not implemented. **Blocked:** trusted verification authority, approval source, entitlement duration/renewal/revocation, audit event and cached-session behavior remain unresolved; Firebase infrastructure is absent.

- **Observed:** signup stores client-selected `mode`; profile editor updates it; home/map/detail use Catalyst mode to select investor content. Relevant files: `src/app/signup/page.tsx`, `src/app/user/[username]/page.tsx`, `src/app/page.tsx`, `src/components/Map/InzlyMap.tsx`, `src/app/idea/[id]/page.tsx`. Data: `users/{uid}`, `ideas/{id}`. No entitlement backend, Cloud Function, Rules, or moderator/admin authority collection found.
- **Required:** mode is display preference only. A trusted, verified entitlement must be required and must not be self-grantable; investor content additionally requires per-idea owner approval (PA-03).
- **Risk:** anyone able to alter profile mode through a client path may appear Catalyst-authorized; UI filtering is not confidentiality protection.
- **Schema:** separate public profile from private/server-managed account fields; add trusted entitlement state with verified source, status, effective/expiry dates, revocation and audit provenance only after owner resolves lifecycle. Do not infer field names or identity of approvers.
- **Backend/frontend:** trusted grant/revoke operation and authorization source; remove profile mode from privileged checks; read public display mode only for presentation. Enforce entitlement at server/Rules resource boundary and refresh/revoke access consistently.
- **Tests:** schema rejects client entitlement writes; owner cannot grant self; valid trusted grant and revoke; expired/revoked user denied; editable mode never changes access; per-idea approval still required; prevent private data/provider access before authorization.
- **Dependencies:** PA-03; PA-02 private/public split; administrator/trusted authority model; non-production Firebase setup and confirmed document shapes.
- **Evidence:** code source-verified; no test evidence for entitlement authorization; emulator/browser/production NOT VERIFIED.

### PA-02 — Profile visibility — APPROVED

**Status:** Partially implemented. Public profile page and public-idea portfolio query exist, but the single profile document is queried for public display. **Blocked:** final public-field allowlist, projection mechanism, opt-out/deactivation, and legacy compatibility are unresolved.

- **Observed:** `users/{uid}` contains email, mode, public presentation fields, and other account/reputation fields. Public profile query uses `users` by username; public page renders fields from that document. Non-owner portfolio query filters ideas to `visibility == public`, but missing-visibility legacy rows are omitted. Relevant files: `src/app/signup/page.tsx`, `src/app/user/[username]/page.tsx`, `src/components/GlobalSearch.tsx`, `src/app/leaderboard/page.tsx`, `src/components/Map/InzlyMap.tsx`. Data: `users`, `ideas`.
- **Required:** everyone can read public profiles through an approved public projection separated from private account data; explicit public fields include the proposed list but final allowlist remains open. Email, private activity, saves, messages, reports and entitlement remain private.
- **Risk:** a readable Firestore document cannot be field-redacted by Rules. Reading the profile document may expose email and privileged/account fields even if the UI does not render them.
- **Schema:** public profile projection plus private account/entitlement record or an approved server projection; stable owner mapping and compatibility reader. Field allowlist and migration strategy are not approved.
- **Backend/frontend:** route/search/map/leaderboard read only the public projection; owner screens use private data through authenticated path; profile editing writes allowlisted fields and cannot change entitlements.
- **Tests:** anonymous/authenticated public projection read; private fields denied; owner private read; profile update field allowlist; search/map/leaderboard only expose approved fields; legacy user read behavior; deactivated/opt-out behavior when decided.
- **Dependencies:** PA-01; query/index inventory; confirmed legacy samples; Rules and emulator.
- **Evidence:** source/query behavior verified by inspection; security boundary not emulator-tested.

### PA-03 — Idea visibility — APPROVED

**Status:** Partially implemented in client presentation, not access control. **Blocked:** inheritance for linked problems, versions, discussions, answers and attachments; grant expiry/revocation; non-Catalyst grant exception; and legacy missing-visibility semantics remain unresolved.

- **Observed:** create form writes public/restricted/investor visibility. Feed/map filter client queries; idea detail fetches and then computes visibility in React. Investor status comes from mutable profile mode. Owner portfolio sees all; visitors see explicit public ideas. Relevant: `src/app/create/page.tsx`, `src/app/page.tsx`, `src/components/Map/InzlyMap.tsx`, `src/app/idea/[id]/page.tsx`, `src/app/user/[username]/page.tsx`, `src/components/QuestionItem.tsx`. Data: `ideas`, `ideas/{id}/versions`, `problems`, `comments`, `questions`, `answers`, `access_requests`, `collaborationRequests`, `nda_acceptance`, Storage answer paths.
- **Required:** public available to all; restricted available to owner and approved active collaborators; investor available to owner and verified Catalyst users explicitly approved per idea. Catalyst alone grants no per-idea access.
- **Risk:** direct Firestore reads can bypass UI; linked child collections or download URLs can reveal content after parent denial/revocation; legacy records with absent visibility have unclear access semantics.
- **Schema:** trusted per-idea grants/membership and parent reference policy; child visibility relationship must be confirmed before schema change. Preserve collection names and legacy reads; no silent default to public.
- **Backend/frontend:** trusted grant decision; parent-aware read authorization for all child data and file access; UI displays only what user is allowed to access but is not the control; owner approval action must not accept client-selected requester/role.
- **Tests:** unauthenticated/public allowed; unauthorized restricted/investor denied including direct document/child/file read; owner allowed; active collaborator allowed as approved; pending/rejected/revoked denied; Catalyst without approval denied; approved Catalyst allowed; entitlement revoke effect; missing visibility fail-closed behavior after decision; owner grant only.
- **Dependencies:** PA-01, PA-04, PA-05, PA-06, PA-07, PA-09; field inheritance and legacy policy decisions; Rules/emulator and required indexes.
- **Evidence:** client filtering verified by source; access boundary NOT VERIFIED.

### PA-04 — Collaborator permissions and revocation — APPROVED

**Status:** Partially implemented. Request decision UI and direct pair chat exist; canonical active membership, restricted-content rights, read-and-discuss scoping and revocation do not.

- **Observed:** idea owner controls refine/version UI; `TeamManagement.tsx` updates a request status and creates a direct two-person chat on approval. No membership record/revocation writer. Child discussion UI includes answer subscriptions and scalar votes. Relevant: `src/components/TeamManagement.tsx`, `src/app/idea/[id]/page.tsx`, `src/components/QuestionItem.tsx`, `src/lib/messaging.ts`, `src/app/messages/[chatId]/page.tsx`. Data: `collaborationRequests`, `ideas`, versions subcollection, discussions, `chats`.
- **Required:** active collaborators read and discuss only; owner alone edits, versions and invites; owner can revoke. “Discussion” scope and live listener/history effect remain unresolved.
- **Risk:** approved status can be mistaken for authorization without a canonical relationship; revoked users may retain content/chat access; no defined boundary for edit/invite operations.
- **Schema:** explicit team membership relation with owner, user, source request, active/revoked lifecycle and audit timestamps. Exact fields and historical approval mapping require confirmation; no migration this phase.
- **Backend/frontend:** atomic approval creates membership and status transition; owner-only revocation updates trusted membership and team chat roster; hide owner-only refine/invite UX consistently; stop unauthorized listeners and writes. Do not add extra collaborator rights without approval.
- **Tests:** owner can approve/revoke; requester cannot self-approve; collaborator can read/discuss only; collaborator cannot edit idea/create version/invite/revoke; revoked collaborator denied future idea/discussion/team-chat reads and sends; direct chat remains independent under PA-07; repeat/reinvite semantics once decided.
- **Dependencies:** PA-03, PA-05, PA-07; exact discussion scope and revocation semantics; trusted backend/Rules.
- **Evidence:** UI and data flow source-verified only.

### PA-05 — Access and collaboration requests — APPROVED

**Status:** Partially implemented. Separate collections and initial create/decision UI exist, but authorization, state machine, duplicate handling, cancellation and distinct permission outcomes are incomplete.

- **Observed:** idea detail writes `access_requests` and `collaborationRequests` with direct client `addDoc`; access row uses `userId`, collaboration row uses requester/creator IDs; owner-facing approval exists in TeamManagement; dashboard has another request surface according to repository audit. The idea detail lookup selects first matching status and the owner updates status directly. Data: `access_requests`, `collaborationRequests`.
- **Required:** keep separate; new attempt after rejection preserves prior record; access and collaboration grants remain distinct; requester may create/cancel pending, owner decides; one active request per user/idea/request type (active-key/concurrency details open).
- **Risk:** spoofable IDs/status, duplicate active rows, inconsistent decision surfaces, accidental overbroad access, and conflicting approvals.
- **Schema:** attempt history and canonical status/timestamps/decision provenance; stable active key or trusted transaction/server operation requires chosen idempotency and duplicate semantics. Preserve existing collection names and records.
- **Backend/frontend:** validate Auth UID and owner relation server side; atomic single approval lifecycle with membership/grant creation; requester cancellation and retry after rejection; present separate statuses and exact scope. Pending expiry/reasons/cooldowns/legacy duplicate behavior remain undecided.
- **Tests:** each request type can be submitted; foreign requester denied; only owner decides; requester can cancel pending but cannot decide; rejected history retained and new attempt possible; concurrent duplicate creation yields one active request; duplicate approval does not create duplicate membership/chat/grant; access approval does not imply collaboration permission and vice versa.
- **Dependencies:** PA-03, PA-04, PA-06; identity key, lifecycle expiry, exact per-request access semantics; Rules/emulator.
- **Evidence:** request paths and UI source-verified; no tested authorization/state machine.

### PA-06 — Versioned NDA acknowledgement — APPROVED

**Status:** Partially implemented; current record is not versioned and no read gate is enforced. **Blocked:** terms/version process, protected visibility categories, legal review, retention, expiry and renewal remain unresolved.

- **Observed:** idea detail checks `nda_acceptance` by `userId`/`ideaId` and adds `{userId, ideaId, timestamp}`. It is a client-side modal check after data has already been read. Relevant: `src/app/idea/[id]/page.tsx`, `src/components/SoftNDAModal.tsx`. Data: `nda_acceptance`.
- **Required:** acknowledgement of displayed, versioned terms before access for designated ideas; record agreement version, user, idea and timestamp; acknowledgement is not a grant and does not claim legal NDA protection.
- **Risk:** content may already be fetched before acknowledgement; old acceptance is treated as current regardless of terms; request status/Catalyst check may be conflated with access; client can forge a record absent Rules.
- **Schema:** immutable acknowledgement evidence with approved version identifier and server timestamp; preserve legacy rows as legacy/unknown version (do not assert they satisfy current terms). More fields/retention require product/legal decision.
- **Backend/frontend:** read gate enforced before sensitive content exposure; show exact versioned terms; record UID/version/time in trusted path; ensure grant checks remain independent. No final terms or required visibility category assumed.
- **Tests:** acknowledgement for exact current version; old version does not satisfy new version when renewal policy requires; forged UID/version rejected; no restricted content returned before both access and acknowledgement gates; public/un-designated behavior according to decision; legacy acknowledgement does not silently count as versioned.
- **Dependencies:** PA-03; final legal text/version and category/renewal policy; backend and Rules.
- **Evidence:** soft client check source-verified only; no legal or authorization verification.

### PA-07 — Chat membership and removal — APPROVED

**Status:** Partially implemented. Deterministic direct one-to-one chats and message subscriptions exist. Idea-team groups and revocation-based history access are absent.

- **Observed:** `lib/messaging.ts` query-then-find plus deterministic `pair_...` transaction, `participants` array, client-supplied `senderId`, batch message+summary write, dual latest-100 listeners for `createdAt` and legacy `timestamp`; route passes current UID. `TeamManagement.tsx` creates a direct owner/requester chat, not an idea-scoped group. Relevant: `src/lib/messaging.ts`, `src/app/messages/page.tsx`, both tracked chat detail route variants, `src/components/TeamManagement.tsx`. Data: `chats`, `chats/{id}/messages`.
- **Required:** direct and idea-team group chat; team roster follows trusted membership; owner revocation removes access to chat history and future messages. Direct chats remain independent. Previously viewed/copied/exported content cannot be recalled.
- **Risk:** participant array is client-writable unless Rules prevent it; sender identity depends on caller argument; no group chat link to idea/membership; two live listeners can expose cached history after removal; no audit/retention semantics.
- **Schema:** distinguish direct/team chat and link team chat to idea/membership; trusted roster version or membership relation. Exact owner/handover, re-invite and audit fields unresolved. Existing direct pair IDs/messages remain readable.
- **Backend/frontend:** server derives sender UID; trusted roster operation expands/removes group membership; revoke prevents server reads/writes and UI unsubscribes/clears cached data; direct chat behavior stays separate. Message pagination plan required (currently latest 100, not cursor-paged).
- **Tests:** nonparticipant cannot read/query chat/messages; participant can; forged sender denied; client cannot expand roster; approved team join adds group membership; revocation blocks history/future sends/listeners; direct chat unaffected; legacy timestamp messages remain readable; cursor pages stable with same timestamps; listener cleanup.
- **Dependencies:** PA-04, PA-05, PA-03; immediate revocation/cache/download behavior, retention/audit, re-invite and group ownership decisions; Rules/emulator.
- **Evidence:** direct chat helper has local unit coverage (see existing `src/lib/messaging.test.ts`); no group/revocation/authorization emulator or browser evidence.

### PA-08 — Voting and moderation — PARTIALLY APPROVED

**Status:** Partially implemented only as UI write affordances and report submission. Permanent upvotes, layered moderation, moderator appointment, confidential reporting, appeals, evidence exchange, notifications and delivery policy are not implemented. Many approved appeal mechanics are executable requirements but depend on unresolved governance, timing, evidence and infrastructure questions. Do not implement unresolved pieces by inference.

- **Observed:** `QuestionItem.tsx` increments scalar `upvotes` directly for questions/answers, so repeated requests can increase counts; it creates answers and image URLs. `idea/[id]/page.tsx` writes report rows. `ReportModal.tsx` collects report input. No moderator queue, moderator roster, hide/permanent-delete/appeal workflow, in-app notification centre, evidence packet, support intake, durable notification retry worker or audit trail found. Data: `questions`, `answers`, `reports`, Storage answer objects. No Functions source, Rules, or moderation backend found.
- **Required, approved:** one permanent upvote per user/target, no downvotes/removal; authors edit/delete own content; idea owners hide third-party content on own idea without rewriting; trusted platform moderators act platform-wide; administrator-only moderator appointments; permanent deletion requires moderator review/authorization; reporter identity visible only to trusted moderators/admins; affected author alone can appeal; independent reviewer, administrator fallback; uphold/modify/reverse outcomes; moderation action remains active pending appeal and deletion remains recoverable through appeal window; 14-day filing clock from delivered in-app notice using frozen author timezone; actionable notice; in-app form plus support fallback; redacted relevant evidence; author and reviewer evidence rights; five-day response to new material; one reasoned extension up to five days with pause/resume rules; silence is not admission; role-limited final outcome notices to author and idea owner immediately after finalization; durable in-app notifications, no email/admin follow-up; initial attempt plus at most three automatic retries.
- **Risk:** unbounded vote inflation; arbitrary client edits/deletion; report identity leakage; owner/moderator impersonation; no appeal access/due process; irreversible deletion before appeal; private evidence leaks; notification loss or deadline disputes; unsupported deadline/timezone calculations.
- **Schema:** vote ledger keyed to user+target and trusted count projection while preserving historic scalar counts; content moderation state/history; trusted moderator roster/grants; reports with private reporter identity and role-protected evidence; appeal, notice, evidence, response, extension, reviewer, outcome and audit records; notification outbox/durable inbox with retry metadata. Exact collection names, file controls, audit retention and role sources remain unapproved or unresolved; no schema should be chosen silently.
- **Backend/frontend:** transactional/idempotent vote operation; audited author/owner/moderator actions; server-controlled moderator appointment and review assignment; confidential report access; appeal creation and deadline calculation from frozen timezone; evidence redaction and scoped access; extension pause/resumption; recoverable moderation state; immediate outcome record and durable notifications/retries; frontend author report/appeal/evidence UI and role-specific notices; admin/moderator console with least privilege. This is a substantial workflow, not a Rules-only change.
- **Tests:** concurrency/duplicate upvotes; no downvote/unvote; historic scalar count compatibility; author/owner/moderator action matrix; owner cannot rewrite/delete third-party content; only assigned trusted roles access reporter/evidence; affected author only files appeal; reviewer independence/fallback; delivery clock/timezone freezing; exact 14-day and 5-day boundaries; extension once/max-five/pause-resume; pending action and recoverability; evidence redaction; silence continues merits review; outcome fields/recipients; retry exactly 3 after initial, exhaustion retains in-app item and audit without email or admin task.
- **Dependencies:** PA-02/03/04/06/09/10; decisions on vote identity/counter/historical counts; moderator/admin qualification and appointment; report fields and access; appeal delivery event/timezone edge rules; support intake; content recovery; evidence formats/retention; notification retry cadence/window/audit; data privacy/legal review; non-production infrastructure.
- **Evidence:** source verified; existing local tests do not establish these controls; no emulator/browser/production verification.

### PA-09 — Storage uploads — NOT STARTED (unapproved)

**Status:** Blocked by missing product policy; do not adopt the older proposal’s image-only/2 MB recommendation as approval.

- **Observed:** `QuestionItem.tsx` allows a client-side 2 MB check and uploads a UUID-prefixed original filename to `answers/{questionId}/{filename}`, then stores `getDownloadURL()` result in `answers.imageUrl`. No Storage Rules or server validation found.
- **Required:** no approved policy yet. Decisions needed for allowed types, maximum size, download/token visibility, access inheritance, deletion/retention and attachment lifecycle.
- **Risk:** client size/MIME can be bypassed; downloadable token can bypass intended parent access; unbounded storage/path misuse; orphaned objects.
- **Schema/backend/frontend/tests/dependencies:** only after owner approval; then validate authenticated ownership, parent relationship, MIME/size/path, restricted-content inheritance, safe URL handling and deletion. Emulator positive/negative tests and browser upload journey required. PA-03/04/06 and account-retention decisions are dependencies.

### PA-10 — Account deletion and retention — NOT STARTED (unapproved)

**Status:** Blocked by missing product/legal policy; current deletion UI is not a complete deletion implementation.

- **Observed:** `user/[username]/page.tsx` deletes ideas currently loaded into local state, then `users/{uid}`, then Firebase Auth. It does not enumerate all authored/shared records, subcollections, messages, saves, requests, reports or Storage objects. Failure midway leaves partial deletion.
- **Required:** no approved policy yet. Owner must decide shared ownership/contributions, personal data removal, anonymization, retained audit evidence, retention/legal hold and transfer.
- **Risk:** orphaned personal data, loss of shared work, incomplete/non-idempotent deletion and unsupported privacy claims.
- **Schema/backend/frontend/tests/dependencies:** after decisions, trusted resumable/idempotent deletion workflow, status/progress UI and dependency-aware cleanup or anonymization. Test partial failure/retry, shared records, related data and retention exceptions. PA-02/03/04/07/08 and legal/privacy schedule are dependencies.

## Cross-cutting security conditions

1. PA-01–PA-08 policy approval is not implementation approval for undocumented edge cases. Do not invent missing lifecycle semantics.
2. No frontend field such as `mode`, `isModerator`, status, sender ID, requester/owner ID or participant array can establish a privileged relationship.
3. Firestore Rules cannot redact selected fields from a document. Profile separation must precede a broad public read.
4. Client-side query filters and hidden controls are UX only. Authorization requires trusted server logic and/or explicit Rules, tested in an authorized emulator.
5. Child collections and Storage downloads must not be more permissive than parent resources; download-token behavior must be resolved.
6. Preserve existing collection names and legacy reads; no migration or historical data rewrite is in this audit.
7. No rules or emulator result is evidenced in this repository. No production security claim is supported.

## Files likely to require modification

These are impact candidates, not authorized edits. The implementation roadmap orders them and has acceptance gates. Further paths may be added after code-level design review; no unrelated modules should be rewritten.

**Frontend/data writers:**

- `src/app/signup/page.tsx`
- `src/app/user/[username]/page.tsx`
- `src/app/user/[username\]/page.tsx` (malformed sibling route; confirm routing/compatibility before modifying)
- `src/app/page.tsx`
- `src/app/create/page.tsx`
- `src/app/idea/[id]/page.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/saved/page.tsx`
- `src/components/GlobalSearch.tsx`
- `src/components/Map/InzlyMap.tsx`
- `src/components/TeamManagement.tsx`
- `src/components/QuestionItem.tsx`
- `src/components/ReportModal.tsx`
- `src/components/SoftNDAModal.tsx`
- `src/app/messages/page.tsx`
- `src/app/messages/[chatId]/page.tsx`
- `src/app/messages/[chatId\]/page.tsx` (malformed sibling route; confirm navigation compatibility)
- `src/lib/messaging.ts`
- `src/types/index.ts`

**New trusted service/UI candidates, only after decisions and environment approval:**

- `src/lib/server/` (entitlement, profile projection, request/membership/chat, moderation/appeal, notification and deletion services as approved)
- `src/app/api/` or approved Firebase Functions source for trusted operations (no Functions source currently found)
- approved profile projection and moderation/appeal/notification components/routes
- tests adjacent to affected modules and emulator Rules/service suites

**Configuration/infrastructure (blocked pending authorization):**

- `firestore.rules`, `storage.rules`, `firebase.json`, `firestore.indexes.json`
- Firebase Functions package/source and lockfile only if approved architecture requires it
- emulator test configuration/scripts and CI workflow after runner approval

## Verification status

| Verification category | Result |
|---|---|
| Repository source review | Performed for the paths and references listed above. |
| Unit tests | No new tests run or added in this audit. Existing baseline is not re-asserted here. |
| Firebase Emulator | Not run; Rules source/configuration/tooling and authorized non-production setup are absent/unverified. |
| Browser | Not run; browser test plan exists separately, but no Playwright setup or execution evidence was found. |
| Production Firebase | Not accessed; no deployed Rules verification. |

## Review gates before implementation

- Confirm the canonical approval register path and reconcile the stale root-level register. The updated register is treated as the current decision source for this audit only.
- Product owner must resolve all open implementation details listed under PA-01–PA-08 and explicitly approve PA-09/PA-10 before their policy is implemented.
- Project owner/operator must separately authorize non-production project/configuration, sanitized Rules/index shapes and emulator/CI setup.
- After those gates, refine schemas against sanitized legacy samples and produce executable Rules/service designs with fail-closed tests. No production deployment is included.
