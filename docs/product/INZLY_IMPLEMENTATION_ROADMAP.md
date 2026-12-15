# Inzly Product Approval Implementation Roadmap

**Status:** PROPOSED FOR REVIEW — no implementation authorization is inferred.
**Companion audit:** [`INZLY_IMPLEMENTATION_GAP_ANALYSIS.md`](./INZLY_IMPLEMENTATION_GAP_ANALYSIS.md).
**Decision source:** `docs/INZLY_PRODUCT_APPROVAL_REGISTER_UPDATED.md`; requested `docs/product/INZLY_PRODUCT_APPROVAL_REGISTER.md` was not found.
**Safety boundary:** no production Firebase access/deployment, data migration, or policy invention. Preserve current work and collection paths. Each verification layer is reported separately.

## Delivery principles

- Fail closed for private resources; default deny in executable Rules.
- Treat client state, profile mode, request payload IDs, participant lists and moderator fields as untrusted.
- Keep owner-approved policy separate from unresolved implementation choices. Pause the dependent task until an explicit owner decision exists.
- Add validators before writes, trusted server operations for multi-record lifecycle changes, and legacy-compatible readers without migration.
- Require authorized non-production emulator tests before any authorization control is called verified. No deployment is part of this roadmap.
- Report source review, unit tests, emulator tests, browser tests, CI and production verification as separate evidence.

## Prioritized work plan

### R0 — Approval and environment gate

**Priority:** P0
**Scope:** PA-01–PA-08 unresolved details; PA-09/PA-10 approvals; non-production environment authorization.

- **Tasks:** reconcile canonical register path; record explicit owner choices for unresolved PA-01–PA-08 items; approve PA-09 and PA-10 or leave them out of scope; supply sanitized document-shape and Rules/index requirements; authorize explicit non-production Firebase project and operator tooling; identify approved CI runner.
- **Dependencies:** product owner, Firebase project owner and operator approvals.
- **Acceptance criteria:** register records decision/date/scope/conditions; no assistant recommendation marked approved absent explicit owner choice; environment has an explicit non-production project identifier and no production default; required data shapes are reviewed without private production records.
- **Security requirements:** no secrets/environment values are printed; no production connection; no Rules authored from assumptions.
- **Tests/evidence:** document review and safe local tool/version checks only after operator approval. Not a security test.
- **Emulator tests:** none until setup is approved.
- **Browser scenarios:** none until emulator and isolated accounts exist.
- **Gate:** stop dependent implementation if any item remains unresolved.

### R1 — Trusted authorization foundation and emulator harness

**Priority:** P0
**Scope:** non-production config, default-deny Rules, emulator test harness, trusted identity/entitlement/role primitives.

- **Tasks:** after R0, create explicit emulator config, pinned CLI/JDK/test dependencies and scripts; define server-managed entitlement and administrator/moderator source; create Firestore/Storage default-deny rules, then add only approved collection/resource access; indexes for proven queries; configure emulator CI only after runner approval.
- **Dependencies:** R0; confirmed shapes and collection access matrix.
- **Acceptance criteria:** missing project ID fails closed; selected project must be explicitly approved non-production; no deploy script in test path; Rules source is versioned; role/entitlement derives from trusted source; current collection names retained.
- **Security requirements:** prohibit client writes to privileged fields; field allowlists; trusted Auth UID; cross-resource relationships checked; private content default denied; no profile-mode grants.
- **Unit/integration tests:** trusted role/entitlement resolver; request data tampering; missing/invalid role; read/write field-diff protections.
- **Firebase Emulator tests:** unauthenticated deny; public allowlists; owner actions; cross-user deny; Catalyst without entitlement and without per-idea grant denied; valid approved access allowed; moderator/admin boundaries; Storage path/type/size only after PA-09 approval.
- **Browser scenarios:** unauthorized restricted content and public profile reads in isolated accounts after emulator-ready app wiring.
- **Acceptance evidence:** emulator pass is not production verification.

### R2 — Profile projection and Catalyst authorization (PA-01, PA-02)

**Priority:** P0
**Tasks:** define explicit public/private schema mapping; create projection reader/writer; update signup/profile/search/map/leaderboard/feed; move Catalyst authorization to trusted server-managed lifecycle; make profile mode presentation-only.
- **Dependencies:** R0, R1; final public field allowlist, opt-out/deactivation, projection and legacy decisions; entitlement verifier/approver/expiry/revocation source.
- **Acceptance criteria:** public profile returns only approved fields; private account and entitlement fields are not readable by public clients; client profile update cannot affect entitlement; missing/legacy projection handled without broad fallback exposure.
- **Security requirements:** profile document separation because Rules do not redact fields; least-privilege readers; no user-controlled privileged field.
- **Tests:** Zod write contracts; field allowlist and tampering tests; projection compatibility; access matrix unit/integration tests.
- **Emulator tests:** anonymous profile allowlist; private field denial; owner private access; Catalyst forged mode denied; verified entitlement but no per-idea grant denied.
- **Browser scenarios:** signup/profile creation; visitor public profile; changing mode does not unlock investor content.

### R3 — Idea access, NDA, requests and membership lifecycle (PA-03–PA-06)

**Priority:** P0
**Tasks:** encode parent/child visibility; approved access grant and NDA gate; request validation/contracts; deterministic active request lifecycle with retry-after-rejection; atomic owner approval; canonical membership and revocation; owner-only edit/version/invite controls.
- **Dependencies:** R0–R2; approved child inheritance, legacy visibility behavior, request cancellation/expiry/reasons/cooldown, distinct access/collaboration scope, NDA text/version/category/renewal/retention, discussion scope and revocation semantics.
- **Acceptance criteria:** only owner/active approved collaborator sees restricted content; investor content requires verified entitlement and explicit per-idea owner approval; acknowledgement version is recorded and never independently grants access; rejected request history is retained; exactly one active request per approved key under concurrency; owner approval creates one membership; collaborator cannot edit/version/invite by default; revocation blocks future access.
- **Security requirements:** server derives requester/owner UID; immutable owner/relation fields; no direct client status elevation; parent visibility inherited by children; operations atomic/idempotent; no legacy record migration.
- **Tests:** contract valid/invalid/legacy-compatible; duplicate/concurrent request; separate request outcomes; approval replay; unauthorized owner/status/UID edits; NDA version and gate; revoke and reapply; query compatibility.
- **Emulator tests:** owner/requester/foreign user/pending/rejected/approved/revoked access matrix across idea, versions, discussion and applicable files; no child bypass; no forged approval.
- **Browser scenarios:** discover and save public idea; open restricted idea and request access/collaboration; owner approves; collaborator reads/discusses but cannot edit/invite; owner revokes and access is denied.

### R4 — Chat teams, access revocation and pagination (PA-07)

**Priority:** P0
**Tasks:** preserve current direct-chat path; add explicitly approved idea-team chat and trusted roster operations; derive sender from Auth on trusted write; revoke access to team chat history/future messages; implement cursor pagination while dual-reading legacy timestamps.
- **Dependencies:** R1 and R3; roster expansion/removal authority, active-listener/cache/download handling, re-invitation, audit/retention, group ownership/handover, precise cursor/tie-break policy.
- **Acceptance criteria:** direct chats remain independent; idea group roster matches active authorized membership; revoked member cannot retrieve history or send; removed client unsubscribes/clears local rendered data; old timestamp records remain readable; pagination has no gaps/duplicates for timestamp ties.
- **Security requirements:** server-derived `senderId`; participant list is not client-authoritative; reads and writes require current membership; batch summary update validates sender and membership; no privileged system messages forged by users.
- **Tests:** unit cursor merge/ties/legacy records; sender assertion; listener unsubscribe and error handling; group lifecycle idempotency.
- **Emulator tests:** nonparticipant read/write deny; forged sender deny; client roster expansion deny; active member allow; revoked history/future-send deny; direct pair unaffected.
- **Browser scenarios:** owner approves collaborator; participants exchange messages; owner revokes and removed account loses team-chat access; direct chat remains usable.

### R5 — Permanent voting and moderation/appeals (PA-08)

**Priority:** P0 for authorization/confidentiality; P1 for full appeal operations
**Tasks:** first deliver approved permanent one-upvote ledger/counter semantics; separately design and implement moderation content state/history, trusted moderator appointments, confidential reports, appeal workflow, evidence, notifications and audit. Do not combine into a single unreviewed schema change.
- **Dependencies:** R0–R1; unresolved PA-08 vote identity visibility, trusted count model and historical scalar counts; role eligibility and roster lifecycle; report detail access; appeal delivery event/timezone/DST/missing-zone rules; notice taxonomy; evidence/redaction/access/retention/file caps; support fallback intake; recoverability; reviewer availability; late-response/repeat appeal behavior; notification retry cadence/window/audit.
- **Acceptance criteria:** only one permanent upvote per Auth UID/target; duplicate and concurrent attempts do not increment twice; existing counts preserved pending approved treatment. Authors manage own content, owners can hide only on own ideas, only moderator can authorize permanent deletion, moderator roles are trusted/admin-appointed, reporter identity not visible to target/owner. Appeal rules and notification details match every approved register condition.
- **Security requirements:** ledger/counters are trusted; no client moderator flags; case-level least privilege; reporter/evidence confidentiality; append-only audit where approved; permanent-delete retention respects appeal window; durable notification is committed before retries; no email fallback/admin task because explicitly excluded.
- **Tests:** unit state machine, vote concurrency, deadline calculations with fixed timezone and edge dates, extension pause/resume, eligibility, reviewer independence/fallback, immutable audit, notice serialization redaction, retry exhaustion, pending-action/recovery behavior.
- **Emulator tests:** owner/author/moderator/admin/reporters and unrelated users access matrix; no reporter identity leakage; illegal hide/delete/appeal actions denied; evidence only visible to authorized case participants; vote duplication races.
- **Browser scenarios:** submit report; author receives actionable notice; file in-app appeal and evidence; respond to new evidence/request extension; reviewer finalizes; both recipients see only role-appropriate durable notices; author sees appeal outcome; idea owner sees visibility effect only.
- **Stop condition:** no workflow development until outstanding policy choices that affect data exposure, deadlines, role scope, deletion or evidence handling are explicitly resolved.

### R6 — Storage policy and upload enforcement (PA-09)

**Priority:** P1; BLOCKED — PA-09 NOT STARTED
**Tasks after approval:** confirm file types/limits/visibility/token model/deletion; validate uploads against authenticated user and parent record; use constrained paths; clean URLs so they do not bypass authorization; Rules and UI limits; controlled deletion.
- **Dependencies:** explicit PA-09 approval; PA-03 visibility inheritance; PA-04 attachment discussion scope; PA-06 acknowledgement gates; PA-08 appeal evidence uploads if sharing the system; PA-10 retention.
- **Acceptance criteria/security:** server-enforced MIME, bytes, path, ownership and parent authorization; no public token leakage for restricted objects; uploads fail closed.
- **Tests:** valid/invalid contract; forged parent/path; MIME spoof; boundary and over-size; unauthorized read/delete; orphan object failure recovery.
- **Emulator tests:** anonymous, foreign, owner, collaborator, revoked and public access cases with approved policies.
- **Browser scenarios:** approved user attaches an allowed file; invalid type/size rejected; unauthorized restricted download denied.
- **Stop condition:** do not rely on current 2 MB UI check as policy approval.

### R7 — Account deletion and retention (PA-10)

**Priority:** P1; BLOCKED — PA-10 NOT STARTED
**Tasks after approval:** map data relationships; design idempotent, resumable trusted deletion/anonymization/transfer workflow; define Auth deletion sequencing and user feedback; define retained audit record schedule and legal holds.
- **Dependencies:** explicit owner/legal/privacy decision; PA-02 profile split; PA-03 shared idea ownership; PA-04 collaboration; PA-07 messages; PA-08 reports/appeals; PA-09 uploads.
- **Acceptance criteria/security:** no partial silent deletion; retries safe; shared work follows approved transfer/retention; personal data removed/anonymized as approved; audit records retained only under approved schedule; authorization verified.
- **Tests:** unit plan generation, idempotency, partial failure/retry; integration references across all collections; no deletion of others' work; retention cases.
- **Emulator tests:** owner/foreign access during deletion; all approved related documents and objects handled; retry does not corrupt relations.
- **Browser scenarios:** user requests account deletion, sees clear status, and retained/shared items behave per approved decision.
- **Stop condition:** do not expand current client-side loop or run cleanup scripts before approval.

### R8 — Release verification and browser/CI journeys

**Priority:** P1
**Tasks:** after the emulator system and app test hooks are approved, set up Playwright and isolated accounts/data; add approved emulator-backed CI; keep report categories distinct; preserve existing unit tests and build/lint/type checks.
- **Dependencies:** R1–R7 as relevant; Node/tooling approval; CI runner approval; test account provisioning; secrets policy for CI (never read/print credentials); stable non-production project isolation.
- **Acceptance criteria:** ten journeys execute in isolated non-production environment; reset process is non-destructive and isolated; CI uses explicit non-prod config and cannot deploy; build/type/lint run without disabled validation.
- **Browser journeys:** (1) signup/profile creation, (2) create idea, (3) create problem, (4) discover/save idea, (5) request collaboration, (6) owner approval, (7) participant messaging, (8) owner refines idea, (9) visitor public profile, (10) unauthorized restricted-content attempt. Add PA-08 report/appeal and PA-09 uploads only after those decisions are implemented.
- **Tests:** mocked/unit, Firestore/Storage emulator, browser, CI, and production status reported separately. No production verification is implied.

## Priority/dependency overview

| Order | Work | Priority | Gate |
|---|---|---|---|
| R0 | Explicit owner decisions + environment/config approvals | P0 | Must complete before policy-dependent implementation |
| R1 | Non-production emulator + default-deny authorization foundation | P0 | Authorized project and confirmed shapes required |
| R2 | Public profile projection + trusted Catalyst entitlement | P0 | R0/R1; PA-01/02 open details resolved |
| R3 | Idea visibility, NDA, request lifecycle, membership/revocation | P0 | R0–R2 and linked-resource semantics |
| R4 | Team chat, revocation and message pagination | P0 | R3 plus chat lifecycle decisions |
| R5 | Voting, moderation, appeal and notification platform | P0/P1 | PA-08 unresolved governance and workflow details resolved |
| R6 | Storage enforcement | P1, blocked | PA-09 explicit approval required |
| R7 | Account deletion/retention | P1, blocked | PA-10 explicit approval required |
| R8 | Browser/CI release verification | P1 | Runner/tooling and emulator approval |

## Files expected to change

The precise touched set should be refined per work item before implementation. Candidate existing paths are enumerated in the companion gap analysis and include profile/signup/feed/map/idea/dashboard/saved routes; `TeamManagement`, `QuestionItem`, `ReportModal`, `SoftNDAModal`; messaging routes and `src/lib/messaging.ts`; shared types/contracts; and relevant tests. The malformed route siblings `src/app/user/[username\]/page.tsx` and `src/app/messages/[chatId\]/page.tsx` need route/navigation compatibility review before edits or consolidation.

New candidate files include server services under `src/lib/server`, approved API/Functions operations, profile projection/moderation/appeal/notification UI, strict contracts and unit/integration tests. Only after R0/R1: `firestore.rules`, `storage.rules`, `firebase.json`, indexes, emulator scripts and an approved CI workflow. PA-09 and PA-10 policy-dependent changes remain out of scope until approval.

## Evidence and exit criteria

For each task, record task ID, priority, status, root cause, files changed, tests added, verification performed and remaining dependencies. Use status labels: `NOT STARTED`, `IN PROGRESS`, `TESTED`, `FIXED`, `BLOCKED`, `NOT VERIFIED`.

The project is ready for a security implementation milestone only when approved policies have executable default-deny controls, all positive/negative Rules tests pass in the explicitly authorized non-production emulator, required indexes/query shapes are compatible, browser journeys pass against isolated emulator data, and CI reproduces the evidence without deploy access. Even then, production security remains **NOT VERIFIED** until separately authorized deployed Rules inspection and verification occur.

## Review requested

This roadmap is presented for review only. No code, Rules, dependencies, CI or production data changes are authorized by this document. Implementation should begin only after the product owner authorizes a specific work package and all external environment gates for that package are satisfied.
