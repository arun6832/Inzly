# Inzly 2.0 master checklist

Historical audit snapshot: 15 Dec 2026 (see current gate reconciliation at end). Status applies to inspected local source only. `TESTED` means the listed local validation passed; it does not imply production authorization.

| ID | Priority | Task | Status | Evidence / affected area | Verification |
|---|---|---|---|---|---|
| A-01 | P0 | Inventory app, routes, services, integrations and data access | TESTED | `INZLY_REPOSITORY_AUDIT.md` | source review, `tsc` |
| A-02 | P0 | Map personas, journeys and permissions | IN PROGRESS | `INZLY_USER_JOURNEY_AUDIT.md`, `role-access.svg` | source review |
| S-01 | P0 | Establish Firestore and Storage rules authorization | BLOCKED | no rules/deployment config in repository | Requires Firebase project owner, rules and emulator/deployed verification |
| S-02 | P0 | Prevent mutable profile mode from granting Catalyst entitlement | NOT VERIFIED | AuthContext/profile mode, client visibility filters | Requires trusted entitlement model and rules |
| S-03 | P0 | Authenticate, allowlist and validate Notion sync endpoint | TESTED | `src/app/api/testcases/sync/route.ts`, server helper/tests | Vitest |
| S-04 | P0 | Verify intelligence bearer-token and ownership enforcement | TESTED | `/api/intelligence/*` | 7 mocked route tests; Firebase Rules/Admin deployment still NOT VERIFIED |
| S-05 | P1 | Review deletion, NDA, restricted metadata and logs | NOT VERIFIED | profile/account deletion and NDA flows | source review; production policy needed |
| D-01 | P1 | Canonicalize observed schemas and legacy compatibility | IN PROGRESS | `INZLY_DATA_MODEL.md` | source review |
| I-01 | P1 | Reliable idea creation/refinement and version snapshots | IN PROGRESS | `ideaLifecycle.ts`, create page, RefineIdeaModal | mocked batch/transaction tests; no emulator; problem writes separate; legacy version history not migrated |
| I-02 | P1 | Implement Building status transition | IN PROGRESS | idea detail + lifecycle service | mocked transaction tests; client owner check is not authorization; Rules/browser persistence unverified |
| F-01 | P1 | Map current/legacy problems and preselect linked problem | IN PROGRESS | `geoUtils.ts`, `problemSelection.ts`, map/create | mapping and URL selection unit tests; browser map journey pending |
| F-02 | P1 | Define Save/Like/Skip and persistent semantics | NOT VERIFIED | home discovery and savedIdeas paths | product semantics and integration tests pending |
| F-03 | P1 | Cursor pagination and feed metrics | NOT VERIFIED | discovery feed | source review/testing pending |
| M-01 | P1 | Unify message writes, summaries and legacy timestamp reads | IN PROGRESS | both generated chat routes use `messaging.ts` | mocked batch/listener/ordering tests pass; emulator/browser verification pending |
| M-02 | P1 | Secure chat membership and sender identity in rules | BLOCKED | no rules present | S-01 |
| C-01 | P1 | Consolidate collaboration lifecycle and team membership | NOT VERIFIED | collaboration requests/dashboard | source audit pending |
| G-01 | P1 | Align map location, query and city/radius behavior | IN PROGRESS | map and create problem schemas | source review; geospatial strategy pending |
| R-01 | P2 | Define evidence-based reputation and vote integrity | NOT VERIFIED | likes/questions/answers/leaderboards | audit pending |
| X-01 | P2 | Propose focused execution workspace | NOT VERIFIED | no implementation until workflows assessed | proposal pending |
| U-01 | P2 | Fix Settings route, public navigation, accessibility and mobile | NOT VERIFIED | `/settings` link has no route; journey audit | route and UX review pending |
| Q-01 | P0 | TypeScript validation | TESTED | current tree | `npx tsc --noEmit --incremental false` passed |
| Q-02 | P1 | Vitest suite | TESTED | Current: 49 tests, 8 files | Fresh `npm test -- --reporter=dot` passed after adding problem contracts |
| Q-03 | P1 | ESLint | FIXED | Current: 0 errors, 0 warnings | Fresh `npm run lint` |
| Q-04 | P1 | Production build | FIXED | `incremental:false` avoids Windows TS worker path assertion without disabling strict checks | Fresh `npm run build` passed; CI/second Windows environment still pending |
| Q-05 | P0 | Firebase emulator security/API integration | BLOCKED | no rules/config; Firebase CLI, Java, and rules-unit-testing unavailable | See `INZLY_FIREBASE_RULES_PROPOSAL.md`; install/configure only in approved dev environment |
| D-02 | P0 | Validate idea creation and revision writes with shared Zod contracts | TESTED | `src/lib/ideaLifecycle.ts`, `src/lib/ideaLifecycle.test.ts` | Invalid draft/revision rejected before Firestore operation; full Vitest and TypeScript pass |
| S-06 | P1 | Filter other users' public profile portfolios by public visibility | FIXED | `src/app/user/[username]/page.tsx` | Query requires `visibility == public`; Firestore Rules read boundary remains NOT VERIFIED |
| Q-06 | P1 | Reconcile working-tree lint errors and warnings | FIXED | dashboard, inbox, profile routes, search, map, image component and script | Current lint: 0 errors, 0 warnings |

## 15 Dec 2026 development cycle records

| Task | Priority | Status | Root cause | Files changed | Tests added | Verification | Remaining dependencies |
|---|---|---|---|---|---|---|---|
| SEC-DEC-01 | P0 | IN PROGRESS | Firebase authorization policy depends on unresolved product decisions and no approved emulator environment exists. | `docs/INZLY_SECURITY_DECISIONS.md` | None; policy document. | Source-reviewed against Rules proposal and security audit. | Product-owner approvals; approved non-production Firebase setup. |
| API-INT-01 | P0 | TESTED | Route authorization had no route-level tests; errors exposed provider/auth exception details; provider client initialized before request validation. | Intelligence route handlers, `routes.test.ts`, security audit. | 7 route tests. | Fresh results recorded after final validation below. | Emulator/Rules, deployment identity and real provider remain NOT VERIFIED. |
| BLD-01 | P1 | FIXED | TS incremental cache path comparison normalized slash forms differently on this Windows Next 16.2.1 build. | `tsconfig.json`; build/security/debt records. | Build validation only; no standalone test. | Strict-checking production `npm run build` passed after `incremental:false`. | Confirm in CI/another Windows environment. |
| Q-07 | P1 | FIXED | Remaining findings were unused values, hook dependencies and raw image elements. | `scripts/seed-v2.mjs`, create/home/profile pages, map, `QuestionItem`, `TeamManagement`. | Existing suite retained. | Fresh `npm run lint`: 0 errors, 0 warnings. | Browser/CI verification remains separate. |
| ROUTE-01 | P1 | TESTED | Malformed route siblings are distinct generated routes with distinct UI and compatibility behavior. | `docs/INZLY_SECURITY_DECISIONS.md`; repository audit. | No route tests. | Next build route manifest and source/navigation review. | Route migration/redirect approval before removal. |
| DATA-01 | P1 | IN PROGRESS | Contracts beyond ideas need canonical and legacy shapes before broad write validation. | No schema changes in this cycle. | No tests. | Reviewed current docs and model coverage. | Continue incremental contracts with per-collection tests; no migrations. |
| REG-01 | P1 | IN PROGRESS | Regression inventory identifies untested Firestore/browser workflows. | `routes.test.ts`, `problemContracts.test.ts`; regression document. | 7 mocked API route cases and 3 problem-contract tests. | Vitest 49/49. | Emulator/browser journeys remain pending. |

Prior gate-cycle result: 46 Vitest tests pass; TypeScript passes; ESLint has 0 errors and 12 warnings; production build passes with `incremental:false`. This is superseded by the current release preparation record below. Firestore/Storage Rules remain BLOCKED. No emulator, browser, production Firebase, or real AI provider verification was performed.

## Current security gate reconciliation — 15 Dec 2026

| Task | Priority | Status | Root cause | Files changed | Tests added | Verification | Remaining dependencies |
|---|---|---|---|---|---|---|---|
| SEC-GATE-01 | P0 | IN PROGRESS | Product recommendations in the decisions doc are not approvals. | `INZLY_SECURITY_GATE_REPORT.md`, `INZLY_PRODUCT_APPROVAL_REGISTER.md` | None. | Ten approval areas recorded as NOT STARTED. | Explicit product-owner decisions. |
| FIREBASE-READY-01 | P0 | BLOCKED | Firebase CLI, Java, Rules testing package, emulator config, Rules sources and indexes are absent. | `INZLY_FIREBASE_NON_PRODUCTION_SETUP.md` | None; no emulator exists to run. | Command/package/file availability checked locally; no environment values or remote service accessed. | Operator approval for Node 22/JDK 25/tooling; authorized non-production project, Rules/index requirements and CI. |
| RULES-01 | P0 | BLOCKED | No approved authorization policy or authorized non-production Firebase configuration. | None. | None. | No Rules authored; no production connection/deployment. | Product approval, confirmed document shapes, non-production config. |
| CONTRACTS-01 | P1 | IN PROGRESS | Existing source inventory documents some legacy shapes, but likes/votes lack a writer/ledger and policy-dependent fields remain undecided. | `src/lib/problemContracts.ts`, `INZLY_CORE_INTEGRITY_DESIGN.md` | 3 problem contract tests; other schemas design-only. | Source/data-model review; no speculative vote ledger introduced. | Confirmed legacy examples and approved write field contracts; then incremental schemas/tests. |
| INTEGRITY-01 | P1 | IN PROGRESS | Save/vote/request records use client query/add or scalar increments; deterministic IDs and request/team lifecycle are not established consistently. | `INZLY_CORE_INTEGRITY_DESIGN.md` | None; design only. | Six designs document candidate semantics without changing writers. | Approve duplicate keys, vote semantics, membership and revocation lifecycle. |
| RELEASE-01 | P1 | IN PROGRESS | No checked-in CI workflow/provider runner was available to verify build. | Docs/designs only. | Fresh local validation. | 49/49 Vitest; TypeScript pass; ESLint 0 errors/0 warnings; production build pass. | Approved CI environment and browser automation. |
| PROBLEM-CONTRACT-01 | P1 | TESTED | Problem creation had no runtime write validation; server-managed UID/status/time were mixed into the client payload. | `src/lib/problemContracts.ts`, test and create page. | 3 contract/legacy compatibility tests. | Included in fresh 49-test suite and TypeScript check. | Rules still must enforce ownership; sanitized legacy variants need further confirmation. |
| INTEGRITY-DESIGN-01 | P1 | IN PROGRESS | Existing save/vote/request/member/message identities and lifecycles are inconsistent or missing. | `INZLY_CORE_INTEGRITY_DESIGN.md` | None; design artifact. | Six designs include schemas, duplicate behavior, legacy, transaction, Rules and test cases. | Product/schema approvals before writer changes. |
| BROWSER-01 | P1 | NOT VERIFIED | Browser tooling/config and emulator are absent; local Node 20.11.1 is below current Playwright Node support. | `INZLY_BROWSER_TEST_PLAN.md` | None; ten journeys planned. | Local inventory and official framework requirements reviewed. | Operator approval for Node 22, tooling, emulator and CI. |
| LINT-01 | P1 | FIXED | 12 findings were unused values, effect dependencies, dead mount state and raw image elements. | Seed script, create/home/profile pages, map, `QuestionItem`, `TeamManagement`. | None; existing tests retained. | ESLint 0 errors, 0 warnings. | CI remains unverified. |

Current checks supersede older summary rows: 49 tests, 0 lint warnings, passing build. Emulator tests: NOT RUN. Browser tests: NOT RUN. Production verification: NOT RUN.

Historical reconciliation (15 Dec, before the build/API stabilization): branch was `developing`; local validation was 39 Vitest tests, TypeScript pass, lint 0 errors/21 warnings and a build worker path failure. This snapshot is superseded by the current gate reconciliation above. Firebase authorization remains BLOCKED; local filtering does not establish a Firestore read boundary.

## 15 Dec task records

| Task | Priority / status | Root cause | Files modified | Tests added | Verification | Remaining dependencies |
|---|---|---|---|---|---|---|
| S-01 | P0 / BLOCKED | No checked-in Rules evidence or approved emulator environment; policy decisions are unresolved. | None. Read-only inventory only. | None; no executable policy was invented. | No rules/config files, Firebase CLI, Java or rules-unit-testing package found. No secrets or remote project accessed. | Approved deployed Rules export, product authorization decisions, non-production Firebase setup. |
| D-02 | P0 / TESTED | Lifecycle write functions accepted structurally typed values without runtime validation. | `src/lib/ideaLifecycle.ts`, `src/lib/ideaLifecycle.test.ts` | Invalid draft and invalid revision rejection cases. | Vitest 39/39 and TypeScript pass. | Extend canonical/compatibility contracts to other collections and reads. |
| S-06 | P1 / FIXED | Public profile portfolio queried all ideas owned by the profile, including restricted/investor records. | `src/app/user/[username]/page.tsx` | None; behavior verified by source inspection only. | Non-owner query constrains `visibility == public`; full lint/typecheck pass. | Rules must enforce reads; legacy records without visibility need intended policy. |
| Q-06 | P1 / IN PROGRESS | Full-project lint had 15 errors; some findings were in narrow timestamp and JSX handling paths. | Dashboard, inbox, canonical and legacy profile routes, search. | None. | ESLint now reports 0 errors and 21 warnings; TypeScript passes. | Incremental warning cleanup; resolve malformed route sibling with migration plan. |
| Q-04 | P1 / NOT VERIFIED | Next 16.2.1 build worker asserts on slash normalization of `.next/cache/.tsbuildinfo` on Windows after app compilation. | None in this pass. | None. | `npm run build`: optimized compilation passes; worker exits on path assertion. | Reproduce and fix on supported Windows/toolchain without weakening type validation. |
