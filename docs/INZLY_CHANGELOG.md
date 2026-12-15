# Inzly improvement changelog

## 14 Dec 2026 — Phase Zero and initial P0/P1 fixes

- Inspected route tree, source inventories, configs, Firebase client/Admin integration, APIs and existing validation.
- Confirmed missing checked-in Firestore/Storage rules; no production claim is made.
- Secured Notion sync route with Firebase bearer verification, UID allowlist, bounded Zod payload validation and fail-closed configuration checks.
- Added Notion route/helper tests.
- Normalized current and legacy problem records for map discovery; added selection/loading of a map-linked problem in create flow.
- Consolidated chat route sends onto messaging service; service batches message and parent summary writes and reads latest records from both timestamp schemas.
- Messaging page now sends through shared service; service batches message and chat-summary writes, and subscribes to both canonical and legacy timestamp fields.
- Tests: Vitest 20 passed (4 files); TypeScript passed; targeted ESLint passed with 0 errors and 0 warnings. Full ESLint failed (17 errors/29 warnings). Production build compiled then failed in Next TypeScript worker on Windows `.tsbuildinfo` path assertion.
- Remaining risks: no rules/emulator verification, route build failure, broad lint backlog, account cleanup and entitlement gaps.

## 14 Dec 2026 — Continuation: reconciliation, tests and lifecycle integrity

- Reconciled map/problem preselection, Notion authentication and messaging reports against current source. Added focused `problemSelection` and messaging service tests, including merge order/latest 100, batch summary consistency, listener error forwarding/cleanup, and deterministic chat ID transaction behavior. Added a Firebase-rejected-token Notion test.
- Added a non-executable Firebase Rules policy matrix with approval questions; implementation is blocked because no Firebase CLI, Java, rules-unit-testing package, rules or emulator config is available.
- Implemented owner-UI-initiated Building transition through a transaction with a version snapshot; added mocked transaction coverage. Client-side owner checks do not replace Rules.
- Found create/refine were separate idea/version writes and refinement snapshots reused the old version number. Added shared lifecycle service: idea+v1 batch; revision+next version transaction; Building+next version transaction. Legacy version records are not migrated.
- Routed the generated malformed chat-route sibling through shared messaging service and added visible listener/send errors; improved idea status state handling and removed an `any` cast in the changed detail page.
- Validation: `npm test -- --reporter=dot` — 36 tests / 6 files passed; `npx tsc --noEmit --incremental false` passed; latest `npm run lint` failed with 15 errors and 22 warnings; `npm run build` compiles then fails at the existing Windows `.tsbuildinfo` path assertion.
- Remaining risks: emulator/browser verification absent, no production rules, legacy schema/version records not migrated, feature backlog remains.

## 15 Dec 2026 — Foundation stabilization continuation

- Reconciled the current checkout against the 14 Dec audit documents. The actual branch is `developing`; pre-existing untracked Intelligence work and `project_structure.txt` were preserved.
- Rechecked Firebase tooling/config by filenames and command availability only; found no checked-in rules/deployment config, Firebase CLI, Java runtime, or `@firebase/rules-unit-testing`. No environment values, credentials, or deployed project were accessed. Authorization matrix remains a proposal pending approved policy and non-production setup.
- Added Zod contracts for idea drafts and revisions and validation at lifecycle write boundaries. Invalid drafts/revisions fail before any Firestore operation.
- Filtered non-owner public profile portfolios to `visibility == public`; owners retain their complete portfolio. This is a query behavior fix only; actual Firestore authorization remains NOT VERIFIED.
- Removed full-project lint errors from dashboard timestamp handling, inbox timestamp formatting, canonical and legacy profile JSX, and search JSX. No checks were disabled.
- Verification: Vitest 39/39 passed; TypeScript passed; lint has 0 errors and 21 warnings. Production build compiles but fails in the existing Next Windows TypeScript worker `.tsbuildinfo` path assertion.
- Remaining dependencies: approved deployed-rules inspection and non-production Firebase setup, entitlement/profile visibility policy, full legacy schema/version evidence, lint warning cleanup, and build worker investigation.

## 15 Dec 2026 — Security assurance and build stabilization

- **SEC-DEC-01 | P0 | IN PROGRESS.** Added `INZLY_SECURITY_DECISIONS.md`: observed behavior, unresolved risks, choices, recommended defaults and mandatory product approval for profile privacy, idea visibility, Catalyst, collaborator/request permissions, NDA, chats, moderation, reports, Storage and deletion; added non-production Firebase readiness checklist. No executable Rules drafted. Tests: none. Verification: source review. Remaining: owner decisions and approved non-production setup.
- **API-INT-01 | P0 | TESTED.** Added seven mocked route-level Intelligence tests for missing/invalid auth, ownership denial, invalid data, provider failure, valid owner flows and side-effect ordering. Removed exception detail from responses and deferred Groq initialization until after auth/input validation. Files: Intelligence route handlers and `routes.test.ts`. Verification: Vitest 46/46; TypeScript passes. No emulator, browser, real provider or production verification.
- **BLD-01 | P1 | FIXED.** Reproduced Next 16.2.1 Windows TS worker `.tsbuildinfo` slash comparison. Set `incremental:false` without relaxing strict checking. Files: `tsconfig.json`. Verification: production build now completes. Remaining: CI/second Windows confirmation.
- **Q-07 | P1 | IN PROGRESS.** Removed unused imports/variables from several files without suppressions. Fresh lint: 0 errors and 12 warnings. Remaining warnings concern hooks, images and one unused script variable.
- **ROUTE-01 | P1 | TESTED.** Documented malformed sibling routes and references after reviewing source and successful build manifest. Did not delete routes. Browser/legacy URL compatibility remains NOT VERIFIED.
- **DATA-01 | P1 | IN PROGRESS.** Broader collection schemas remain unimplemented pending canonical write and legacy-shape decisions; no migration performed.

## 15 Dec 2026 — Security gate and emulator readiness

- **SEC-GATE-01 | P0 | IN PROGRESS.** Added `INZLY_SECURITY_GATE_REPORT.md`, separating decisions requiring product approval, technical implementation after approval, and external Firebase setup. No recommendation is treated as approval. Tests: none. Verification: reconciled current security decision, audit and Rules proposal. Dependency: explicit product-owner decisions.
- **FIREBASE-READY-01 | P0 | BLOCKED.** Added `INZLY_FIREBASE_NON_PRODUCTION_SETUP.md` with exact install/check/emulator commands and index candidates. Local check confirms Firebase CLI, Java, Rules test package, emulator config, Rules sources and indexes are absent. Tests: none. Verification: command/package/file availability only; no credentials or remote project read. Dependencies: approved non-production project and setup inputs.
- **RULES-01 | P0 | BLOCKED.** No executable Rules/indexes authored; no production connection. Dependencies: owner approval, confirmed shapes and authorized non-production config.
- **CONTRACTS-01 | P1 | IN PROGRESS.** Reviewed direct writers and legacy model. Did not infer vote/like ledger semantics or broad field ownership. No code/tests/migration in this cycle. Dependencies: confirmed legacy shapes and approved write contracts.
- **INTEGRITY-01 | P1 | IN PROGRESS.** Documented current save/vote/request/team/message/deletion gaps; did not introduce speculative identity or retention behavior. No code/tests in this cycle. Dependencies: approved lifecycle decisions and then emulator-compatible implementations.
- **RELEASE-01 | P1 | IN PROGRESS.** Fresh local verification: Vitest 49/49, TypeScript passes, lint 0 errors/12 warnings, production build passes. CI and browser verification not available.
- **PROBLEM-CONTRACT-01 | P1 | TESTED.** Added strict Zod validation before problem Firestore writes, keeping UID/status/timestamp outside client input, plus a tolerant source-observed legacy read shape. Files: `src/lib/problemContracts.ts`, tests and create page. Verification: 3 new tests; suite result 49/49; no emulator/browser authorization claim.

## 15 Dec 2026 — Integrity and browser readiness

- **SEC-APPROVAL-01 | P0 | IN PROGRESS.** Added `INZLY_PRODUCT_APPROVAL_REGISTER.md` with ten owner decisions, current behavior, proposed default, risks, alternatives and approval state. All remain NOT STARTED; none were inferred approved. Tests: none. Dependency: product owner.
- **INTEGRITY-DESIGN-01 | P1 | IN PROGRESS.** Added design-only proposals for deterministic saves, vote ledgers, unique collaboration requests, single approval workflow, membership/revocation and message cursor pagination. Each records current/proposed shape, duplicates, legacy, transactions, Rules and test cases. No production-facing writer changed. Tests: none. Dependency: canonical lifecycle approval.
- **BROWSER-01 | P1 | NOT VERIFIED.** Added ten-journey Playwright plan with Auth/Firestore/Storage Emulator isolation. No package/browser installed and no journey run. Local Node 20.11.1 meets Next 16 minimum but not current Playwright runtime docs; propose Node 22 local/CI after approval.
- **LINT-01 | P1 | FIXED.** Removed unused values/imports, corrected hook dependencies, removed dead mount state and replaced raw image elements using installed Next Image guidance. Files include seed script, create/home/profile, map, QuestionItem and TeamManagement. Tests added: none; existing suite preserved. Verification: lint 0 errors/0 warnings.
- **CI-01 | P1 | NOT VERIFIED.** No checked-in CI workflow/runner available. Fresh local results: Vitest 49/49; TypeScript pass; lint 0/0; build pass. No emulator/browser/production verification.
