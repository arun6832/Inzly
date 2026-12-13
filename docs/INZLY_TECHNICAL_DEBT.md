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
