# Inzly technical debt and limitations

## P0 — authorization and privacy

- Firestore and Storage rules and Firebase deployment configuration are absent. All client-side access assumptions are unverified.
- Catalyst entitlement derives from mutable user profile mode; needs trusted server-managed claim/entitlement before restricted investor content is safe.
- Account deletion does not cover all related records/subcollections, chats, requests or uploaded files; retention and legal policy must be defined before implementing comprehensive deletion.
- Public profile enrichment may query user ideas without a visibility filter; rules must enforce confidentiality and UI should avoid metadata disclosure.

## P1 — data and workflow consistency

- Historical schemas use `creatorId/userId`, `sector/category`, `timestamp/createdAt`, and mixed visibility/status conventions.
- New idea creation plus v1, refinement plus next version, and Building transition plus next version now use batches/transactions in `ideaLifecycle.ts`. Mocked unit tests pass. Firestore persistence/Rules are unverified, problem writes remain separate, and older refinement snapshots may have duplicate numbering/auto IDs that have not been migrated.
- A malformed generated chat route sibling has now been routed through the same messaging service; its distinct route shape remains technical debt and should be reconciled only after verifying generated route behavior. Both route components share service-level coverage, but no browser test exercises either path.
- Collaboration approval paths are duplicated; team membership, revocation, removal, duplicate requests and audit events need one lifecycle.
- Messages now send through one shared service and batch parent summaries; canonical/legacy timestamp listeners merge the latest 100 and expose errors. Mocked service tests pass; actual indexes, rules, listener behavior and message pagination beyond 100 require emulator/browser validation.
- Save/like/skip and scalar voting lack consistent distinct-event semantics and duplicate prevention.
- Feed and dashboard queries have fixed limits; pagination and complete request coverage are needed.
- Geographic discovery needs an index/query design that avoids broad reads and supports global city resolution.

## P2 — platform quality

- Full ESLint currently reports 15 errors and 22 warnings. TypeScript passes. Build fails in Next's Windows TypeScript worker after compile due `.tsbuildinfo` path normalization assertion.
- Firebase Emulator testing is blocked in this environment: Firebase CLI, Java, and rules-unit-testing package are absent, and no rules/config files exist.
- Malformed dynamic route siblings (`[username\]`, `[chatId\]` directory shape) generate extra route paths and duplicate old implementations; reconcile routes carefully after verifying Next manifest and links.
- `/settings` is linked but no route was found.
- Intelligence rate limiting is process-local and does not coordinate server instances.
- Accessibility, reduced-motion, mobile journeys, monitoring and user-facing provider failure behavior need systematic coverage.
- Reputation inputs and public verification badges need evidence-backed definitions.

## External blockers

1. Obtain rules and non-production Firebase emulator/project setup; never assume client filtering is authorization.
2. Decide trusted Catalyst verification and role-change governance.
3. Establish account deletion/retention policy and ownership treatment for collaborative records.
4. Configure explicit Notion sync allowlist for intended trusted callers.
5. Reproduce Next build worker assertion on the supported Windows/toolchain environment before changing build configuration.

## 15 Dec 2026 reconciliation

- Public profile query filtering for non-owners is FIXED in current source (`visibility == public`); Firestore Rules must still deny unauthorized reads. Legacy records without visibility are omitted from non-owner portfolios, and the production read boundary is NOT VERIFIED.
- Idea draft/revision Zod validation is TESTED at `ideaLifecycle.ts` write boundaries. Canonical schemas for other collection types, compatibility read schemas, and migration dry-run/rollback documentation remain IN PROGRESS; no production records were changed.
- Latest full lint run: 0 errors and 21 warnings. Existing warnings span unused imports/variables, hook dependencies, and image usage; clean incrementally without suppressing rules.
- Latest production build compiles but remains CONFIRMED ISSUE due to Next's Windows TypeScript worker path assertion involving `.next/cache/.tsbuildinfo`.
- Firebase security remains BLOCKED because policy inputs and approved non-production emulator tooling are unavailable. No rules were implemented from the proposal.

## 15 Dec 2026 cycle record

- **BLD-01 | P1 | FIXED.** Root cause verified by reproduction: `incremental:true` in `tsconfig.json` caused the Windows Next 16.2.1 TypeScript worker to compare forward-slash and backslash forms of `.next/cache/.tsbuildinfo` after compilation. Set `incremental:false`; strict checks remain enabled. Files: `tsconfig.json`. Tests: production build validation. Verification: `npm run build` completed compilation, TypeScript, static generation and route output. Remaining dependency: confirm on CI/another supported Windows machine.
- **Q-07 | P1 | IN PROGRESS.** ESLint remains at 0 errors and 21 warnings. No rule suppressions were added. Files/tests: none this cycle. Verification: fresh `npm run lint`. Remaining work: unused values, hook dependencies, `<img>` usage; incremental changes should preserve behavior.
- **SEC-DEC-01 | P0 | IN PROGRESS.** Product authorization and non-production emulator decisions are recorded in `INZLY_SECURITY_DECISIONS.md`; no executable rules or external environment configured. Dependency: approvals and non-production setup.

## Current gate reconciliation — 15 Dec 2026

- Historical 15 Dec snapshot above reported 21 lint warnings and a failing build; the subsequent security/build stabilization cycle fixed the Windows path assertion and reduced warnings to 12. Current fresh results: Vitest 49/49, TypeScript pass, ESLint 0 errors/12 warnings, production build pass.
- **FIREBASE-READY-01 | P0 | BLOCKED.** Missing Firebase CLI, Java runtime, Emulator Suite availability, `@firebase/rules-unit-testing`, Rules/config/index files. See `INZLY_FIREBASE_NON_PRODUCTION_SETUP.md`; no secrets or external service accessed.
- **INTEGRITY-01 | P1 | IN PROGRESS.** Save dedupe, vote ledger, request idempotency, membership revocation, cursor message pagination and account deletion remain unresolved. Root cause: existing writers use query-then-add or scalar increments; canonical product semantics and/or persisted relation shapes are absent. Files changed: gate report/data model docs. Tests added: none. Verification: source review. Dependencies: product decisions, canonical keys, and then mocked/emulator tests.
- **RELEASE-01 | P1 | IN PROGRESS.** Build passes locally but supported CI and browser execution were unavailable. No CI success or browser test is claimed.
- After adding the problem write contract, fresh suite count was 49/49; lint was then 0 errors/12 warnings. The later lint cleanup is recorded below.
- **PROBLEM-CONTRACT-01 | P1 | TESTED.** Added runtime validation to the problem create write using source-confirmed fields; UID/status/timestamp are not accepted in the client-editable contract. Legacy aliases are recognized by a tolerant read-shape validator. Files/tests are listed in the data-model record. This does not replace Rules or validate all legacy fields.

## Current release preparation — 15 Dec 2026

- **LINT-01 | P1 | FIXED.** Root cause: remaining warnings were unused values/imports, missing/complex hook dependencies, a dead mount state and raw image elements. Files: seed script, create/home/profile pages, map, `QuestionItem`, `TeamManagement`. Tests added: none; prior suite retained. Verification: fresh ESLint 0 errors/0 warnings; Vitest and TypeScript pass. Dependencies: none for local lint; CI/browser remain unverified.
- **INTEGRITY-DESIGN-01 | P1 | IN PROGRESS.** Six designs are in `INZLY_CORE_INTEGRITY_DESIGN.md`; no writers changed. Root cause: identity/duplicate/revocation semantics are missing or inconsistent in existing data. Tests: none, design only. Dependencies: approval of keys, legacy handling, voting semantics, team lifecycle and message history access.
- **BROWSER-01 | P1 | NOT VERIFIED.** Playwright plan exists; Node 20.11.1 passes Next minimum but is below current Playwright-supported Node lines. No test package/browser install was performed. Dependency: operator approval for Node 22/tooling, emulator and CI.
- **CI-01 | P1 | NOT VERIFIED.** No checked-in `.github` workflow or approved CI runner was available. Build is locally verified only.
