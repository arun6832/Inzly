# Inzly user journey audit

Audit date: 14 Dec 2026. Findings reflect local source, not deployed Firebase rules. Journey diagrams and cross-cutting route/component inventory are in `architecture.mmd` and `INZLY_REPOSITORY_AUDIT.md`.

## Persona capabilities observed

| Persona | Source behavior | Effective authorization | Gap |
|---|---|---|---|
| Explorer | discovery, save, profile, engagement | Firebase authenticated user for writes; public/client visibility logic for reads | persona is descriptive; save/skip semantics and backend rules unverified |
| Sparker | create problem, publish idea, manage own content | UI checks current user; rules absent | ownership is not established by UI alone |
| Builder | discover, request collaboration, message after finding chat | UI flows and Firestore client writes | approval/team membership rules cannot be verified |
| Catalyst | investor-visible discovery after acknowledging NDA | mutable profile `mode` controls client affordance | self-selected mode is not trusted verification; NDA is not an authorization boundary |
| Visitor | landing and public browsing | client filtering; deployed rule behavior unknown | public reads and restricted metadata exposure unresolved |

## Journey matrix

`Verified` means the source path was located; it does not imply end-to-end behavior or deployed authorization was proven.

| Journey | Entry and operation | Auth/role | Persistence, errors and refresh | Status / confirmed issue |
|---|---|---|---|---|
| A Visitor explores | landing → discovery/public idea cards | no account for public surface | feed reads Firestore; empty/error behavior differs by page | Partially verified; rule boundary unknown; public metric counter only updates when stats doc exists |
| B Explorer joins/saves | sign up/profile mode → feed → save | Firebase user; no exclusive Explorer gate | savedIdeas writes exist; reload behavior depends query | Partial; save-vs-like/skip semantics need canonical definition; duplicate writes possible |
| C Sparker publishes problem | create → form → Firestore `problems` | signed-in check in UI | writes current schema `userId/category/status/location`; map now normalizes it | Map mismatch fixed locally; geolocation requirement and write atomicity need verification |
| D Builder requests collaboration | idea detail → collaboration request | signed-in UI | request stored; applicant/owner views | Partial; lifecycle, duplicate prevention and rules unresolved |
| E Owner reviews application | dashboard/request panel → accept/reject | owner check in UI | status update then UI refresh | Partial; duplicated logic and server-side ownership unverified |
| F Accepted users discuss | chat route/inbox → send | signed-in UI | both generated chat routes now use shared helper; message+summary are batched; legacy/canonical timestamp subscriptions merge and sort; listener errors display and both listeners clean up | Unit service tests pass; rules/emulator tests unavailable |
| G Owner grants restricted access | access request → owner decision | owner/requester UI checks | request and NDA records in Firestore | Blocked on rules; approval semantics and audit history need verification |
| H Catalyst views content | investor feed → acknowledge | profile mode + acknowledgement | local NDA acceptance record | Unsafe entitlement model: mutable profile mode; soft NDA cannot guarantee secrecy |
| I Idea lifecycle | create → refine/version → status/history | owner UI | new idea+v1 uses batch; refinement and Building transitions transactionally write parent/version snapshot | Mocked batch/transaction tests pass; UI persistence and authorization need emulator/browser verification; legacy snapshots may retain inconsistent numbering |
| J Geographic discovery | map → city/nearby/radius/heatmap | visitor or signed-in depending page | map reads ideas/problems and enriches authors | Current problem schema mismatch corrected; broader geospatial query and city controls remain unverified |
| K Discussion/voting | detail → comments/questions/answers/votes | signed-in for some mutations | documents/scalar counters | duplicate votes possible where scalar increments lack per-user vote record |
| L Profile/account deletion | profile/settings → edit/delete | account owner UI | deletion removes selected top-level data, then auth account | Cleanup incomplete for messages, requests, subcollections, storage and historical attribution; settings route absent |
| M Intelligence | Intelligence UI → generate/save/retrieve | API token and ownership paths require route-by-route validation | Groq and Firestore persistence | rate limits process-local; output validation, ownership and provider failure handling require further audit |

## Cross-cutting user-experience findings

- Several pages implement similar actions independently, so success behavior can diverge. Messaging now uses one service for new sends, but other collaboration paths remain duplicated.
- Loading, empty, and provider-error states vary. Auth absence can leave some message screens loading rather than offering a login path.
- The interface can show a success state without proving rules accepted the write; deployed Firebase behavior remains unknown.
- Public Domain, Investor Verified, and encrypted communication copy may imply guarantees not established by source. Soft NDA acknowledgement is not enforceable confidentiality.
- Precise browser location should not be required where a manual location option is practical; current create flow needs UX follow-up.
- Mobile, keyboard, reduced-motion, and screen-reader behavior were not exhaustively exercised in a browser.

## Validation limits

No live Firebase, Notion, Groq, or production account was accessed. E2E journeys, permission-denied behavior, reload persistence, and mobile viewport behavior require emulator/test-account validation.

## Continuation verification update

- Problem mapper covers current `category/userId/status=open` and legacy `sector/creatorId/visibility=public`; map-linked `problemId` is resolved and selected even when outside the recent 20. Unit tests pass; no browser map journey was run.
- Notion sync route rejects missing/invalid identity, non-allowlisted UID, absent allowlist and invalid payload before provider writes. Route/helper tests pass; deployed allowlist is not verified.
- Messaging helper writes canonical `createdAt`, updates message and parent summary in one batch, merges legacy/canonical queries to the newest 100 chronologically, forwards listener failures and cleans up both subscriptions. Service-level mocked tests pass; actual Firestore behavior is unverified.
