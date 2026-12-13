# Inzly 2.0 master checklist

Audit snapshot: 14 Dec 2026. Status applies to inspected local source only. `TESTED` means the listed local validation passed; it does not imply production authorization.

| ID | Priority | Task | Status | Evidence / affected area | Verification |
|---|---|---|---|---|---|
| A-01 | P0 | Inventory app, routes, services, integrations and data access | TESTED | `INZLY_REPOSITORY_AUDIT.md` | source review, `tsc` |
| A-02 | P0 | Map personas, journeys and permissions | IN PROGRESS | `INZLY_USER_JOURNEY_AUDIT.md`, `role-access.svg` | source review |
| S-01 | P0 | Establish Firestore and Storage rules authorization | BLOCKED | no rules/deployment config in repository | Requires Firebase project owner, rules and emulator/deployed verification |
| S-02 | P0 | Prevent mutable profile mode from granting Catalyst entitlement | CONFIRMED ISSUE | AuthContext/profile mode, client visibility filters | Requires trusted entitlement model and rules |
| S-03 | P0 | Authenticate, allowlist and validate Notion sync endpoint | TESTED | `src/app/api/testcases/sync/route.ts`, server helper/tests | Vitest |
| S-04 | P0 | Verify intelligence bearer-token and ownership enforcement | NOT VERIFIED | `/api/intelligence/*` | Route review and tests pending |
| S-05 | P1 | Review deletion, NDA, restricted metadata and logs | CONFIRMED ISSUE | profile/account deletion and NDA flows | source review; production policy needed |
| D-01 | P1 | Canonicalize observed schemas and legacy compatibility | IN PROGRESS | `INZLY_DATA_MODEL.md` | source review |
| I-01 | P1 | Reliable idea creation/refinement and version snapshots | IN PROGRESS | `ideaLifecycle.ts`, create page, RefineIdeaModal | mocked batch/transaction tests; no emulator; problem writes separate; legacy version history not migrated |
| I-02 | P1 | Implement Building status transition | IN PROGRESS | idea detail + lifecycle service | mocked transaction tests; client owner check is not authorization; Rules/browser persistence unverified |
| F-01 | P1 | Map current/legacy problems and preselect linked problem | IN PROGRESS | `geoUtils.ts`, `problemSelection.ts`, map/create | mapping and URL selection unit tests; browser map journey pending |
| F-02 | P1 | Define Save/Like/Skip and persistent semantics | CONFIRMED ISSUE | home discovery and savedIdeas paths | product semantics and integration tests pending |
| F-03 | P1 | Cursor pagination and feed metrics | NOT VERIFIED | discovery feed | source review/testing pending |
| M-01 | P1 | Unify message writes, summaries and legacy timestamp reads | IN PROGRESS | both generated chat routes use `messaging.ts` | mocked batch/listener/ordering tests pass; emulator/browser verification pending |
| M-02 | P1 | Secure chat membership and sender identity in rules | BLOCKED | no rules present | S-01 |
| C-01 | P1 | Consolidate collaboration lifecycle and team membership | NOT VERIFIED | collaboration requests/dashboard | source audit pending |
| G-01 | P1 | Align map location, query and city/radius behavior | IN PROGRESS | map and create problem schemas | source review; geospatial strategy pending |
| R-01 | P2 | Define evidence-based reputation and vote integrity | NOT VERIFIED | likes/questions/answers/leaderboards | audit pending |
| X-01 | P2 | Propose focused execution workspace | NOT VERIFIED | no implementation until workflows assessed | proposal pending |
| U-01 | P2 | Fix Settings route, public navigation, accessibility and mobile | CONFIRMED ISSUE | `/settings` link has no route; journey audit | route and UX review pending |
| Q-01 | P0 | TypeScript validation | TESTED | current tree | `npx tsc --noEmit --incremental false` passed |
| Q-02 | P1 | Vitest suite | TESTED | 36 tests, 6 files | `npm test -- --reporter=dot` passed |
| Q-03 | P1 | ESLint | CONFIRMED ISSUE | fresh full lint: 15 errors, 22 warnings | `npm run lint` failed; errors remain in dashboard, inbox, profiles and search |
| Q-04 | P1 | Production build | CONFIRMED ISSUE | Windows path assertion in Next TS worker | build failed after successful compile |
| Q-05 | P1 | Firebase emulator security/API integration | BLOCKED | no rules/config; Firebase CLI, Java, and rules-unit-testing unavailable | See `INZLY_FIREBASE_RULES_PROPOSAL.md`; install/configure only in approved dev environment |

Remaining active tasks: 20 (includes in-progress, confirmed, unverified and blocked tasks; excludes completed inventory, Notion source tests, and local validation passes). Blocked tasks: 3. Local unit results do not establish browser, emulator, or production behavior.
