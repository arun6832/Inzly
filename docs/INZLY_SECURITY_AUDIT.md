# Inzly security and privacy audit

**Date:** 14 December 2026
**Scope:** repository source and installed dependencies only. No production Firebase, deployed rules, external account, logs, or secrets accessed.

## Executive assessment

Product data operations mostly run from the browser using Firebase Web SDK. The repository contains no firestore.rules, storage.rules, firebase.json, or .firebaserc. Therefore access control for ideas, investor/restricted content, profiles, teams, messages, discussions, reports, and uploads is **NOT VERIFIED**. Client-side hiding is not authorization.

The Intelligence API has a narrower server boundary: bearer ID token verification, input schema validation, record ownership checks, and Admin Firestore. Its rate cap is process-local and Firebase Admin credentials remain deployment-dependent.

The Notion sync route was unauthenticated in the pre-existing source. The current working tree now requires a Firebase ID token and a NOTION_SYNC_ALLOWED_UIDS allowlist, validates the batch with Zod and returns generic provider errors. This route fails closed if the allowlist/API config is absent. All 9 related helper/route tests pass locally; production configuration remains unverified.

No claim is made that production Firebase is secure. Deployed rules/configuration require an authorized operator and safe inspection.

The detailed collection-by-collection non-executable policy proposal and approval list is in [`INZLY_FIREBASE_RULES_PROPOSAL.md`](./INZLY_FIREBASE_RULES_PROPOSAL.md). Local availability check found no Firebase CLI, Java runtime, `@firebase/rules-unit-testing`, rule source, or emulator config. Emulator security verification is **BLOCKED** pending an approved non-production setup; no rules were invented or deployed.

## Evidence and status

| Control | Source evidence | Status |
| --- | --- | --- |
| Firestore default deny and collection rules | No Firestore rules/config files found. Many client reads/writes across routes/components. | BLOCKED: need actual deployed rules or approved policy before asserting or deploying. |
| Storage default deny and upload constraints | QuestionItem uploads via Firebase Storage; no rules files. | BLOCKED. |
| Restricted idea read protection | Idea detail gets ideas/{id} with client SDK, then hides some content in rendered UI. Feed/map use visibility filters. | CONFIRMED UI-only protection in source; underlying access NOT VERIFIED. |
| Catalyst entitlement | Signup writes mode to user profile; profile editor can update mode; feed/map/detail inspect client profile mode. | CONFIRMED mutable client profile is used; security policy unresolved. |
| Owner edit controls | Refine and team-management controls are conditionally shown based on idea owner UID. | UI guard only; Rules absent. |
| Access approval | Dashboard and TeamManagement update request documents directly. | UI-only owner controls; Rules absent; duplicated decision logic. |
| Chat membership | Client queries chats/messages. | Membership enforcement NOT VERIFIED. |
| Message sender | Message writers send current Auth UID as senderId. | Rules enforcement NOT VERIFIED. |
| Comment/question/answer/reaction | Client writes records and reads subscriptions. | Auth checks in UI; Rules absent. |
| Saved ideas | Client writes userId/ideaId. | Rules absent; ownership unverified. |
| Reports | Idea detail adds a report from current UID. | Rules absent; no moderator queue/review flow found. |
| Images | QuestionItem uploads to Storage. | Rules absent; type/size/path enforcement unverified. |
| Intelligence API auth | API extracts bearer token and verifies with Firebase Admin. | Source check present; test coverage currently helper-focused. |
| Intelligence record ownership | Update/get/delete handlers check owner. | Source check present; add route-level authorization tests. |
| Intelligence rate limit | Module-level Map holds timestamps. | CONFIRMED deployment limitation: process restart/instances reset or split the cap. |
| Notion sync caller | Route now verifies ID token and exact UID allowlist before parsing/writing. | 6 route tests pass, including rejected Firebase token. |
| Notion payload | Strict Zod schema: title, optional bounded text, max 100 rows. | 4 schema/allowlist tests pass. |
| Error detail | Per-row and outer responses no longer return provider exception details. | Route tests cover validation/authorization outcomes; external provider error path remains limited. |
| Logs | Some client/server code logs exception objects. | Review per error path; ensure provider/auth secrets are not logged. |
| Account deletion | Profile route deletes idea docs and user/Auth; no broad related-record cleanup. | CONFIRMED incomplete data cleanup; implement only with safe, idempotent server workflow and plan. |

## Notion sync control added

The endpoint now requires:

1. NOTION_API_KEY and NOTION_DATABASE_ID.
2. NOTION_SYNC_ALLOWED_UIDS containing one or more comma-separated Firebase UIDs.
3. Authorization: Bearer <Firebase ID token>.
4. A strict body with 1–100 test cases and bounded text fields.

No UID values or Notion/API key values are stored in the repository. Deployment configuration is not changed. The endpoint returns 503 when sync is not configured, 401 without a valid token, 403 for a non-allowlisted user, and 400 for invalid JSON/schema. The allowlist must be set in each deployment before authorized sync callers can use the route.

## Risk register

### P0 — must resolve before production authorization claims

- **Firebase rules unavailable.** Obtain and inspect deployed Firestore and Storage rules; introduce version-controlled rule sources and emulator tests only after policies/data shapes are confirmed.
- **Investor entitlement is mutable.** Define whether Catalyst is self-declared or verified. If privileged, make the entitlement server controlled and enforce it in rules/server reads. Do not grant investor data from profile mode alone.
- **Restricted idea reads.** Enforce data access at the storage boundary. Consider separate public metadata/private content documents if Firestore Rules cannot safely expose only selected fields from one document.
- **Chat and collaboration access.** Ensure participants/owner/requester relationships and status transitions are enforced on writes and reads, not only hidden controls.

### P1 — reliability/privacy

- Public profile query lists all authored ideas without an explicit visibility filter. If Rules permit, restricted/investor metadata may leak; confirm intended public card data and filter or serve safely.
- Search and map query user/idea docs directly; specify which profile fields and visibility data are public.
- Account deletion leaves related documents/subcollections and Storage objects unless external cleanup exists.
- Soft NDA is an acknowledgement record in Firestore; no server-side gate was found on subsequent reads. Product/legal owner must define agreement text/version and desired audit semantics.
- Report records have no visible review/moderation surface or status lifecycle.
- Server rate cap is process local; use a shared store or provider limit where production requires global enforcement.
- Firebase Admin fallback to project-ID-only initialization depends on application default credentials in runtime; verify deployment IAM/config without exposing values.

## Security tests required

### Available now

- Notion route: no allowlist, missing bearer, non-allowlisted UID, invalid schema and valid allowlisted request.
- Notion schema: missing title, unexpected field and >100 rows rejected.
- Intelligence helper tests: bearer extraction, analysis schema/parser, record owner equality, prompt behavior.

### Blocked until rules source/emulator decision

- Unauthenticated and cross-user Firestore reads/writes for every collection.
- Non-owner restricted/investor idea reads.
- Catalyst mode tampering / invalid entitlement.
- Owner-only refinement and approval.
- Requester-only request mutation.
- Nonparticipant chat/message reads; sender spoofing.
- Vote duplication and vote ownership.
- Storage unauthorized path, file size and MIME constraints.
- Account deletion cleanup and retry/idempotency.

No Firebase Emulator tests were executed in this pass. Check whether Firebase CLI, Java, and rules-unit-testing are installed before selecting a test harness; do not connect tests to production.

## External verification needed

- Deployed Firestore Rules and project ID.
- Deployed Storage Rules and bucket.
- Firebase Auth provider/config and Admin runtime identity.
- Which Firebase UID(s) should be authorized for Notion sync.
- Notion database property schema and intended test-case caller.
- Product decision on Catalyst verification and Soft NDA meaning.
- Privacy/retention policy for reports, messages, views, questions, uploads and deleted accounts.

## Security implementation checklist

- [x] Add fail-closed Notion route authentication and UID allowlist in source.
- [x] Validate Notion payload and cap batch size.
- [x] Avoid returning provider exception detail to client.
- [x] Run Notion tests and typecheck; full lint still fails elsewhere (15 errors, 22 warnings).
- [ ] Document NOTION_SYNC_ALLOWED_UIDS deployment setup without storing a UID.
- [ ] Obtain deployed Firestore/Storage rules safely.
- [ ] Define and test collection-level authorization.
- [ ] Define trusted Catalyst entitlement.
- [ ] Add emulator tests after approved non-production tooling/configuration is available; policy proposal created, no rules drafted.
- [ ] Complete privacy/data retention and deletion behavior.
