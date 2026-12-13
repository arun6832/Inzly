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
