# Critical regression scenarios

Local automated status is recorded in `INZLY_MASTER_CHECKLIST.md`. Scenarios below describe expected behavior; untested cases are not represented as passing.

| ID | Scenario | Expected result | Current validation |
|---|---|---|---|
| RT-01 | Visitor opens public discovery | only public records and non-sensitive metadata appear | Not run against Firebase rules |
| RT-02 | User saves then reloads | saved state remains; no duplicate record | Not verified |
| RT-03 | User creates problem with manual/allowed location | validates fields, persists, appears in map query | Problem mapper unit tests pass; creation still requires geolocation; browser journey pending |
| RT-04 | Map opens problem in create page | selected problem loaded even outside recent-page limit | URL resolver and out-of-page fetch selection unit tests pass; browser pending |
| RT-05 | Owner creates/refines idea | initial and subsequent snapshots retain correct sequence/content | Mocked batch/transaction tests pass; emulator/persistence and legacy migration pending |
| RT-06 | Owner changes idea to Building | status changes and a corresponding snapshot/version persists | Mocked transaction/owner/idempotency tests pass; browser and Rules verification pending |
| RT-07 | Unauthorized user reads restricted idea | Firestore denies read regardless of UI | Blocked: rules absent |
| RT-08 | Non-owner approves request | denied | Blocked: rules absent |
| RT-09 | Participant sends message | persisted message and summary update together; appears once | Mocked batch test verifies message and parent summary share one commit; emulator pending |
| RT-10 | Legacy timestamp and canonical createdAt messages | newest 100 render chronologically | Unit tests verify de-duplication, newest 100 and chronological merge; emulator pending |
| RT-11 | Nonparticipant reads chat/sends forged sender | denied | Blocked: rules absent |
| RT-12 | Duplicate question vote | one vote per user and accurate count | Known risk; not fixed |
| RT-13 | Catalyst changes own profile mode | cannot gain privileged content entitlement | Known risk; trusted entitlement absent |
| RT-14 | User deletes account | documented policy-compliant cleanup or retained ownership transfer | Known incomplete cleanup |
| RT-15 | Intelligence request has invalid token/foreign report ID | rejected; no provider call/data disclosure | Route-level coverage pending; existing helper tests pass |
| RT-19 | Notion sync has absent allowlist, absent/invalid token, unauthorized UID or malformed payload | fail closed before any Notion operation | 6 route and 4 helper tests pass; external deployment config not verified |
| RT-20 | Message listener errors or component unmount | safe error surfaced and both listeners stop | mocked listener error-forwarding and cleanup tests pass; browser pending |
| RT-16 | API/provider failure | actionable safe error; no secret/personal data in logs | Partial review |
| RT-17 | Search case variants | same expected result; filters combine correctly | Not verified |
| RT-18 | Mobile and keyboard navigation | all critical actions reachable and layouts usable | Manual browser/accessibility review pending |
| RT-21 | Idea lifecycle receives invalid draft/revision data | Reject before Firestore batch/transaction is opened | Tested by `ideaLifecycle.test.ts`; full local Vitest suite passes |
| RT-22 | Visitor opens another user's public profile portfolio | Query returns only ideas explicitly marked public | Source query verified; not run against Firestore Rules/emulator; visibility remains NOT VERIFIED at storage boundary |

## 15 Dec 2026 additions

| ID | Scenario | Expected result | Current validation |
|---|---|---|---|
| RT-23 | Intelligence API missing/invalid bearer token | 401; Admin Firestore and AI provider are not called | Mocked route test passes; no live Firebase verification |
| RT-24 | Authenticated user reads another user's analysis | 403; private record is not returned | Mocked route test passes; no Rules test |
| RT-25 | Foreign user attempts analysis update/delete | 403 before write/delete; no private payload in response | Mocked route test passes |
| RT-26 | Invalid analysis input/update | 400 before provider/database write | Mocked route tests pass |
| RT-27 | AI provider fails | Generic safe response without provider exception details | Mocked route test passes; external provider not called |
| RT-28 | Authenticated owner reads, updates and deletes analysis | Expected success response | Mocked route test passes; Admin Firestore persistence not verified |

The Intelligence API route suite adds seven mocked route tests. At that cycle's close, Vitest was 46/46; the current total is reconciled below. These tests do not verify deployed Firestore Rules, Admin credentials, browser behavior or production provider configuration.

## Current gate reconciliation — 15 Dec 2026

- **RELEASE-01 | P1 | IN PROGRESS.** Tests added: three problem contract tests in this cycle. Verification: fresh Vitest 49/49, TypeScript pass, lint 0 errors/0 warnings, production build pass. Dependencies: supported CI runner and browser automation environment.
- **RULES-01 | P0 | BLOCKED.** Emulator tests: NOT RUN because Firebase CLI, Java, Rules test dependency, Firebase config and Rules sources are absent. Product approvals and authorized non-production project are also missing.
- **BROWSER-01 | P1 | NOT VERIFIED.** No browser test runner/config is present in the checked-in package scripts/config inspected; full core journeys, keyboard/mobile behavior remain manual/browser work.
- Save/vote/request integrity scenarios remain NOT VERIFIED. Source currently has query-then-add saves, scalar question/answer upvote increments, and duplicate collaboration-request paths; no ledger/key semantics were inferred.
- **RT-29 | Problem create contract** | Valid canonical problem accepted; invalid coordinates and client-supplied UID/status rejected; source-observed legacy `sector`/`creatorId` shape remains readable by compatibility mapper | 3 unit tests pass; no Firestore Rules/emulator/browser verification.

## Browser and integrity preparation — 15 Dec 2026

- **BROWSER-01 | P1 | NOT VERIFIED.** `INZLY_BROWSER_TEST_PLAN.md` recommends Playwright Test and specifies ten journeys, emulator/test-account isolation, and a direct Rules assertion for restricted access. No dependency install or browser run occurred. Node 20.11.1 meets Next 16's minimum; current Playwright docs require Node 22.x/24.x/26.x. Approval to align on Node 22, emulator setup and isolated synthetic accounts is missing.
- **INTEGRITY-DESIGN-01 | P1 | IN PROGRESS.** Six workflow designs specify existing/proposed schemas, duplicate semantics, legacy compatibility, transaction and Rules requirements, and tests. These are design-only; no writers changed pending approval.
- **LINT-01 | P1 | FIXED.** Existing suite retained; fresh lint is 0 errors/0 warnings. No browser tests were run as part of lint cleanup.
