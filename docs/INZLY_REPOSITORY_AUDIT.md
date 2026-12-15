# Inzly repository audit

Audit date: 14 December 2026
Branch: main
Review: local source and installed-toolchain only; no production access.

## Executive summary

The app is a Next.js 16.2.1 App Router client application. Firebase Web SDK is the data plane for most features. A narrower server plane handles Intelligence with Firebase Admin and Groq; a second server route writes to Notion. User personas are profile modes, not a complete authorization system.

Highest-priority findings:

1. No Firestore/Storage rules or Firebase deployment configuration exists in the repository. Product authorization cannot be verified here.
2. Before the current change, POST /api/testcases/sync had no caller authentication and accepted an unvalidated batch before writing Notion. The route now adds Firebase token verification, a UID allowlist and Zod validation; 9 related tests pass.
3. Catalyst visibility is based on mutable users/{uid}.mode in browser logic. No server verification or rules were found to protect that entitlement.
4. Next’s generated route manifest contains canonical dynamic routes and malformed siblings: /user/[username/]/page and /messages/[chatId/]/page. These are separate source files with different implementations, not exact duplicates.
5. Continuation checks: TypeScript passed; 36 Vitest tests passed; full ESLint failed with 17 errors and 28 warnings; build compiled but failed in Next’s TypeScript worker with a Windows slash-normalization assertion on .next/cache/.tsbuildinfo.

## Baseline and preservation

- Branch/status checked before edits: main...origin/main.
- User changes already existed in package files, Notion route, Intelligence routes/UI/schema/helpers/tests, Vitest config, project_structure.txt, and docs. Those were preserved.
- Notion authorization change is additive to the pre-existing route typing changes.
- No commit/deploy, secret read, credential read, Firebase script, or bulk data operation was performed.
- .env.local and scripts/credentials.js were not opened. Variable names below came from source and safe templates only.
- project_structure.txt is an untracked 5.3 MB artifact; its unclear contents were not read.

## Configuration and dependencies

| File | Purpose / dependencies | Findings |
| --- | --- | --- |
| package.json / package-lock.json | Next 16.2.1, React 19.2.4, Firebase client/Admin, Notion, Groq, Leaflet, Zod, Vitest, Tailwind. | Already modified at audit start. |
| next.config.ts | Dev origin and image remote patterns. | Firebase Storage and Dicebear image hosts. |
| tsconfig.json | Strict TypeScript, bundler resolution, @ alias, incremental check. | incremental=true is implicated in current Windows build worker path assertion. |
| eslint.config.mjs | Next Core Web Vitals and TypeScript rules. | Current lint has 17 errors and 29 warnings. |
| vitest.config.ts | Node environment, @ alias, src/**/*.test.ts. | Existing user-added config. |
| AGENTS.md | Read installed Next docs before writing code. | Followed. |
| CLAUDE.md | Contains @AGENTS.md. | No extra instruction. |
| README.md | Product overview, setup, roadmap. | Product intent is not implementation proof. |
| .gitignore | Ignores env files, build output and credentials. | scripts/credentials.js ignored; not read. |

Environment variable names in source: NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, NEXT_PUBLIC_FIREBASE_APP_ID, FIREBASE_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY, GROQ_API_KEY, GROQ_MODEL, NOTION_API_KEY, NOTION_DATABASE_ID, NOTION_SYNC_ALLOWED_UIDS. No values read.

## Source inventory

Detailed user routes, role behavior, data flows and collection map are also in architecture-details.md. This table adds per-path responsibility and risk.

### Routes

| Path | Responsibility, dependencies, data/API | Permission and known issue |
| --- | --- | --- |
| src/app/layout.tsx | Metadata, font, globals.css, AuthProvider, Navbar, Footer. | Global auth loading gate. |
| src/app/page.tsx | Landing/feed; ideas/users/savedIdeas/likes/siteStats; SwipeCard/PublicLanding. | Catalyst filter is client mode; direct counter/save writes. |
| src/app/about/page.tsx | About content. | Public static page. |
| src/app/careers/page.tsx | Careers content. | Public static page. |
| src/app/privacy/page.tsx | Privacy content. | Claims need comparison to actual lifecycle. |
| src/app/login/page.tsx | Firebase email/password login. | Public. |
| src/app/signup/page.tsx | Auth user, username lookup, users/{uid}. | Auth and profile writes are separate. |
| src/app/forgot-password/page.tsx | Firebase reset email. | Public. |
| src/app/auth/action/page.tsx | Firebase email-action/reset flow. | Public. |
| src/app/create/page.tsx | Create idea/problem, geolocation, linked problem, initial version. | Signed-in UI; direct Firestore; location required. |
| src/app/idea/[id]/page.tsx | Detail, linked problem/versions, access/NDA/team/report/save/message/discussion/refine. | Sensitive reads via client; Building transition calls atomic lifecycle service; Rules still absent. |
| src/app/dashboard/page.tsx | Portfolio, inbound requests, collaborations, NDA records/decisions. | Login redirect; access/NDA query only first 10 ideas. |
| src/app/saved/page.tsx | Saved ideas and author messaging. | Signed-in UI; direct Firestore. |
| src/app/map/page.tsx | Dynamic import of browser-only map. | No sign-in redirect. |
| src/app/map/layout.tsx | Map metadata/layout. | Public. |
| src/app/leaderboard/page.tsx | User ranking. | Public reads stored profile metrics. |
| src/app/user/[username]/page.tsx | Canonical profile, authored ideas, owner edit/delete, messaging. | Owner check by UID; profile idea query lacks visible visibility filter; deletion cleanup incomplete. |
| src/app/user/[username/]/page.tsx | Older profile implementation, profile/ideas/message. | Generated path /user/[username/]; omits canonical edit/delete. |
| src/app/messages/page.tsx | Subscribe to chats and fetch counterpart profile. | Rules must enforce chat membership; explicit-any lint issue. |
| src/app/messages/[chatId]/page.tsx | Canonical chat view/send through shared messaging service. | Rules must enforce participant/sender. |
| src/app/messages/[chatId/]/page.tsx | Malformed generated chat route variant; now also uses shared messaging service. | Generated path /messages/[chatId/]; route shape and navigation still need reconciliation. |
| src/app/intelligence/page.tsx | Generate/edit/regenerate/save/reload analysis. | Signed-in UI; token-verified API. |
| src/app/news/page.tsx | Browser fetch to rss2json/TechCrunch. | Public external dependency. |
| src/app/api/intelligence/analyze/route.ts | Validate input, verify token, rate-limit, call Groq, validate response. | In-memory cap differs per instance. |
| src/app/api/intelligence/route.ts | List/create/update saved analyses. | Firebase token/Admin Firestore; update ownership checked. |
| src/app/api/intelligence/[analysisId]/route.ts | Get/Patch/Delete analysis. | Token, owner checks and Admin Firestore. |
| src/app/api/testcases/sync/route.ts | Notion upsert by title. | Now bearer-token + explicit UID allowlist + Zod validation; fails closed without config. |
| src/app/api/testcases/sync/route.test.ts | Route tests for auth, allowlist, invalid input and success. | Provider and Admin mocked. |
| src/app/globals.css, src/app/map/map.css | Global and map styles. | No data access. |
| src/app/icon.png | App icon. | Static. |

### Components

| Path | Responsibility / dependencies / data | Issue |
| --- | --- | --- |
| components/Navbar.tsx | Navigation, GlobalSearch, profile dropdown, signout. | Links to missing /settings page. |
| components/Footer.tsx | Shared footer/BrandMark. | Static. |
| components/PublicLanding.tsx | Signed-out landing/featured preview. | Public. |
| components/SwipeCard.tsx | Signed-in idea card interactions. | Report action only tells user to report from detail. |
| components/PreviewSwipeCard.tsx | Public preview card. | Signup/login CTA; no saved state. |
| components/GlobalSearch.tsx | Queries ideas/users. | Direct Firebase; index/rules needed. |
| components/DiscussionSection.tsx | Live comments/questions and writes. | Signed-in submit gate; rules absent. |
| components/QuestionItem.tsx | Answers, upvotes and Storage upload. | Ownership/uniqueness/type/size rules absent. |
| components/TeamManagement.tsx | Collaboration request fetch/decision/chat welcome. | Duplicate dashboard approval surface; rules absent. |
| components/SoftNDAModal.tsx | Acknowledgement UI. | UI only; no legal/server enforcement. |
| components/ReportModal.tsx | Reason/details form callback. | No report moderation UI found. |
| components/RefineIdeaModal.tsx | Collect revision fields and call shared lifecycle service. | Atomic transaction creates new current version; legacy history not migrated. |
| components/Map/InzlyMap.tsx | Fetch ideas/problems/users; map/geolocation/filters. | Broad client reads then filter. |
| components/Map/FilterBar.tsx | Map mode/radius/layer controls. | UI. |
| components/Map/HeatmapLayer.tsx | Leaflet heat overlay. | Unused HotZone import. |
| components/Map/IdeaPreviewCard.tsx | Map preview, author, chat. | Direct Firebase access. |
| components/AppLoading.tsx, BrandMark.tsx, icons.tsx | Loading and branding. | Presentation. |
| components/ui/button.tsx, card.tsx, dialog.tsx, input.tsx, label.tsx, select.tsx, tabs.tsx, textarea.tsx | Base UI/styled wrappers. | Presentation primitives. |

### Libraries and types

| Path | Exports / dependencies / role |
| --- | --- |
| lib/firebase.ts | Exports app/auth/db/storage; Firebase client initialization. |
| lib/AuthContext.tsx | AuthProvider/useAuth; Auth observer, users/{uid} listener, signOut, update mode. |
| lib/messaging.ts | Chat/Message; getOrCreateChat, sendMessage, subscribeToMessages, subscribeToChats; chats and messages. |
| lib/geoUtils.ts | Geohash, bounding box, city/distance/geolocation, heat score, current/legacy problem normalization; ngeohash/Firebase Timestamp. |
| lib/problemSelection.ts | Parse `problemId` query and include an out-of-page selected problem in create options. |
| lib/ideaLifecycle.ts | Atomic initial idea/version batch, transactional refinement, transactional Building transition; ideas and versions. Client owner UID checks are not security rules. |
| lib/ideaLifecycle.test.ts, lib/messaging.test.ts, lib/geoUtils.test.ts | Mocked lifecycle, messaging and map/selection unit coverage. |
| lib/filter.ts | containsSpam; client-only local filter. |
| lib/constants.ts | PRECISE_AI_NEWS static values. |
| lib/utils.ts | cn class merge helper. |
| lib/intelligence.ts | Shared analysis Zod schema/types/defaults/labels. |
| lib/server/firebase-admin.ts | Admin initialization, token verify, Admin Firestore; credentials require deployment check. |
| lib/server/intelligence.ts | Input validation, token parse, ownership, local rate limit, prompt/response parser. |
| lib/server/intelligence.test.ts | Existing helper/schema tests. |
| lib/server/notion-sync.ts | Payload schema and UID allowlist functions. |
| lib/server/notion-sync.test.ts | Schema/allowlist tests. |
| types/index.ts | UserMode/User/IdeaLocation/Idea types; not a complete Firestore model. |

### Scripts, assets and notes

| Path | Responsibility | Operational note |
| --- | --- | --- |
| scripts/seed-ideas.mjs, seed-v2.mjs | Add users/ideas. | Remote mutations; not run. |
| scripts/seed-map-ideas.mjs, push-district-ideas.mjs | Admin location updates/idea inserts. | Remote mutations; not run. |
| scripts/clear-db.mjs | Delete main Firestore collection documents. | Explicitly not run. |
| scripts/add-test-cases.mjs, push-20-tests.mjs, push-20-more-tests.mjs, push-basic-25-tests.mjs, push-map-tests.mjs | Notion test-case writes. | External mutations; not run. |
| scripts/update-notion-schema.mjs | Notion schema update. | External mutation; not run. |
| scripts/credentials.example.js | Safe Firebase configuration template. | Reviewed only. |
| public/file.svg, globe.svg, next.svg, vercel.svg, window.svg | Static assets. | No runtime data. |
| Tracker/Day1.md through Day13.md | Project history. | Not authoritative current behavior. |
| docs/* | Previous architecture docs and this program audit. | Previous findings corrected against this pass. |
| project_structure.txt | Untracked 5.3 MB generated artifact. | Contents not inspected. |

## Collection and permission matrix

| Data | Readers/writers found | Expected boundary | Status |
| --- | --- | --- | --- |
| users/{uid} | Signup/profile/AuthContext/feed/map/dashboard/search/leaderboard | Owner updates; selected public fields | Rules absent |
| ideas/{id}, versions | Create/refine/detail/feed/map/dashboard/profile | Public, owner, approved access, Catalyst entitlement | Rules absent; UI gating only |
| problems/{id} | Create/map/create form/linked detail | Public read, owner write | Rules absent; shape mismatch |
| savedIdeas | Home/detail/saved | User owns relation | Rules absent |
| likes | Feed reads; vote writer/schema not centralized | User owns unique vote | Incomplete |
| comments/questions/answers | DiscussionSection/QuestionItem | Authenticated author; moderation policy | Rules absent |
| chats/messages | Messaging helper and chat pages | Participants only; sender matches auth | Rules absent |
| collaborationRequests | Detail/TeamManagement/dashboard | Requester creates; owner decides | Rules absent; duplicated logic |
| access_requests/nda_acceptance | Idea detail/dashboard | Requester creates own; owner decides/reads | Rules absent |
| idea_views/reports | Detail | User creates own row; visibility/moderation | Rules absent |
| siteStats/globals | Home | Public read; controlled counter write | Rules absent; increments only if doc exists |
| intelligenceAnalyses | Admin API | Owner only | Token/ownership checked; Admin credentials unverified |
| Notion test database | Notion sync route | UID allowlist | Added; 9 relevant tests pass |
| Question image Storage | QuestionItem | Uploader/path/type/size | Storage rules absent |

## Baseline validation

| Command | Result |
| --- | --- |
| npm run lint | Failed: 15 errors, 22 warnings. Remaining explicit any, JSX quotes, unused imports, hook dependencies. |
| npm test -- --reporter=dot | Passed: 6 files, 36 tests. |
| npx tsc --noEmit --incremental false | Passed. |
| npm run build | Turbopack compile succeeded; TypeScript worker failed comparing forward/backslash forms of .next/cache/.tsbuildinfo. Generated app-path manifest confirms malformed siblings are route entries. |

## Important source distinctions

- Malformed siblings are not duplicate files: the profile sibling omits profile edit/delete; chat sibling now shares messaging data operations but retains a distinct generated route/UI. Do not remove without a route migration plan.
- Product access cannot be safely completed without canonical data requirements and Firebase Rules. No rule or deployment config was found.
- See INZLY_USER_JOURNEY_AUDIT.md, INZLY_SECURITY_AUDIT.md and INZLY_MASTER_CHECKLIST.md for staged findings and status.

## 15 Dec 2026 working-tree reconciliation

- Actual branch: `developing`; the 14 Dec snapshot's `main` branch label is stale for this checkout. Pre-existing untracked Intelligence files and `project_structure.txt` were preserved.
- Current local checks: TypeScript passes; Vitest 39/39 passes; ESLint reports 0 errors and 21 warnings. Production build compiles and then fails in the Windows Next TypeScript worker on `.next/cache/.tsbuildinfo` slash normalization.
- No checked-in Firestore/Storage Rules or Firebase deployment config, Firebase CLI, Java runtime, or Rules testing package was found. No deployed project was contacted and no secret values were accessed.
- Idea drafts/revisions now have Zod write-boundary validation in `src/lib/ideaLifecycle.ts`. Non-owner profile portfolio queries filter to explicit public visibility. These local changes do not establish deployed authorization.
- For current task evidence and unresolved dependencies, see `INZLY_MASTER_CHECKLIST.md` task records and the 15 Dec addenda in the data model, security, regression and technical debt documents.

## 15 Dec 2026 cycle result

- **API-INT-01 | P0 | TESTED.** Added seven mocked Intelligence route security tests; route behavior prevents provider use before authentication and validation and checks ownership before exposing/updating/deleting records. Safe generic errors replace caught exception details. Files: `src/app/api/intelligence/routes.test.ts`, three route handlers and security audit. Verification: Vitest 46/46 and TypeScript passes. Emulator/deployed security is NOT VERIFIED.
- **BLD-01 | P1 | FIXED.** Next 16.2.1 with incremental TS cache on Windows reproduced a slash-normalization assertion after successful compilation. `incremental:false` retained strict validation and production build passed. Files: `tsconfig.json`; see technical debt record.
- **ROUTE-01 | P1 | TESTED.** Build manifest confirms both malformed profile and messaging siblings are separate generated routes; route behavior and navigation references are documented in `INZLY_SECURITY_DECISIONS.md`. No consolidation/deletion performed. Browser compatibility remains NOT VERIFIED.
- Latest checks: Vitest 46/46; `npx tsc --noEmit --incremental false` passes; ESLint 0 errors/12 warnings; `npm run build` passes after the tsconfig correction. Rules and production Firebase remain NOT VERIFIED/BLOCKED.

## Current gate reconciliation — 15 Dec 2026

- Historical summary tables above include pre-stabilization 39-test/21-warning/build-failure snapshots; the later verified state is 46/46 tests, TypeScript pass, ESLint 0 errors/12 warnings, build pass.
- **FIREBASE-READY-01 | P0 | BLOCKED.** Local check found no Firebase CLI, Java, `@firebase/rules-unit-testing`, emulator config, Firestore/Storage Rules, or indexes file. No environment values or Firebase endpoints accessed. Setup steps are in `INZLY_FIREBASE_NON_PRODUCTION_SETUP.md`.
- **CONTRACTS-01 | P1 | IN PROGRESS.** Idea lifecycle remains the only canonical shared collection write contract. Current writer inventory does not establish like/vote ledger or all legacy fields. No schema/migration was inferred in this cycle.
- **RELEASE-01 | P1 | IN PROGRESS.** Fresh local checks passed (49 tests, TypeScript and build); 12 lint warnings remain. No CI or browser execution was available.
- **PROBLEM-CONTRACT-01 | P1 | TESTED.** The create page now parses a strict source-derived problem payload before writing; identity/status/time remain separately injected. Three tests cover valid/invalid payloads and observed legacy aliases. Rules are not present, so runtime schema validation is not an authorization control.
- Prior cycle result after problem-contract tests: 49/49 Vitest, TypeScript pass, ESLint 0 errors/12 warnings, production build pass. This is superseded by the current release preparation record below. Emulator/browser/CI/production verification remains NOT RUN.

## Current security and release preparation — 15 Dec 2026

- **SEC-APPROVAL-01 | P0 | IN PROGRESS.** Ten product authorization decisions are recorded in `INZLY_PRODUCT_APPROVAL_REGISTER.md`; all approvals remain NOT STARTED. No recommendation was treated as policy.
- **INTEGRITY-DESIGN-01 | P1 | IN PROGRESS.** Six source-based core integrity designs are recorded in `INZLY_CORE_INTEGRITY_DESIGN.md`; no production-facing writers changed pending key/lifecycle approval.
- **BROWSER-01 | P1 | NOT VERIFIED.** Playwright is recommended; no framework package/config/spec/CI workflow is installed. Node 20.11.1 meets Next 16's minimum; current Playwright documentation requires Node 22/24/26. No dependency or browser install performed.
- **LINT-01 | P1 | FIXED.** Fresh ESLint passes with 0 errors and 0 warnings; no suppressions.
- **CI-01 | P1 | NOT VERIFIED.** No checked-in workflow or approved CI runner; current build result is local.
- Latest local validation: Vitest 49/49, TypeScript pass, lint 0 errors/0 warnings, production build pass. Firebase Emulator: unavailable/not run. Browser: not run. Production: not verified.
