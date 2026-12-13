# Inzly detailed architecture and permissions

**Reviewed:** 13 December 2026. This is a source-based description of the current working tree. It describes visible UI behavior; it cannot assert deployed Firebase authorization because Firestore/Storage rules and production config are not in this repository.

Related overview and main architecture image: [architecture report](architecture.md) · [diagram](architecture.svg) · [editable diagram](architecture.mmd).

![Role and capability map](role-access.svg)

Editable role diagram: [role-access.mmd](role-access.mmd).

## 1. Role model: what each persona can do

Signup writes a mode value on users/{uid}: explorer, sparker, builder, or catalyst. AuthProvider exposes the profile’s mode as userMode. The code does not implement a general role/permission service, custom claims, or role checks across every route. Most actions check only whether a Firebase user exists. Direct Firebase calls rely on deployed Security Rules for actual authorization.

| Persona | Signup meaning | Explicit role-specific behavior found | Other behavior available in UI |
| --- | --- | --- | --- |
| Explorer | Looking for ideas | Gets public ideas in feed/map. | Signed-in explorer can publish ideas/problems, save, message, comment, submit questions/answers, report, request collaboration/access, and use Intelligence. |
| Sparker | Posting problems | No distinct route, feed, or action logic checks sparker. | Same signed-in actions as other modes; problem publishing is not exclusive. |
| Builder | Creating solutions | Profile copy/editor supports builder identity; no builder-only action gate found. | Same signed-in actions; idea publishing/refining is not restricted to builder in UI logic. |
| Catalyst | Investor/advisor | Home and map query public + investor visibility. Idea detail grants investor-visible content and then shows Soft NDA before non-public content. | Same signed-in actions as other modes. No server-side Catalyst verification in these product flows. |

Signup offers all four modes; the profile editor only offers builder and catalyst. Switching back to explorer/sparker is not offered in that editor.

### Capability matrix

Yes means a visible UI path exists. Owner means idea author only. Rules-dependent means the action is issued directly from the browser to Firebase and actual access depends on deployed Rules.

| Capability | Visitor | Signed-in user | Idea owner | Catalyst |
| --- | --- | --- | --- | --- |
| Home feed / public map | Public landing includes featured idea; map route has no sign-in redirect | Public content | Same as any signed-in user | Also gets investor-visible ideas |
| Restricted idea feed/map | Not listed | Omitted from normal query | Own content appears in owner pages; feed/map still filter by visibility | No special restricted-list access |
| Open detail | Route attempts Firestore read; actual read depends on Rules and client rendering | Public content; restricted content blocked in UI absent approval | Treated as granted | Investor-visible content treated as granted |
| Accept Soft NDA | No action (handler requires user) | After access is granted | Not required in UI | Prompted before full investor-visible detail |
| Request access | No action | Creates pending access request | Receives request in Studio | Same access request flow |
| Request collaboration | No action | Creates pending join request | Receives and can approve/reject | Same join flow |
| Refine and create version snapshot | No controls | No controls | Owner sees Refine control | Only if also owner |
| Save idea | No | Yes | Yes | Yes |
| Comment/question/answer/react | Submit controls require sign-in | Yes | Yes | Yes |
| Start chat/send message | Some paths route to login; send handler requires user | Yes | Yes | Yes |
| Report idea/user | Submission requires user | Yes | Yes | Yes |
| Create idea/problem | Login prompt | Yes; both modes | Yes | Yes |
| Generate/save AI analysis | Sign-in prompt | Yes; API verifies Firebase token | Yes | Yes |
| Edit profile/delete account | No controls | Own profile only in UI | Own profile only | Own profile only |

**Security distinction:** The idea detail client fetches idea and related data before conditionally rendering parts of it. Hidden text/buttons do not protect a Firestore document. Verify Rules to learn whether restricted data can be read by non-owners.

### Visibility flow

| Idea visibility | Discovery query | Detail behavior | NDA/access behavior |
| --- | --- | --- | --- |
| public | Listed for everyone | Content shown | No NDA/access request |
| restricted | Excluded from normal feed/map | Owner or approved requester gets content; others see request UI | Signed-in non-owner can create pending access_requests. Once approved, user accepts Soft NDA into nda_acceptance. |
| investor | Listed for Catalyst | Owner or Catalyst treated as granted | Catalyst sees NDA prompt before full details. Mode comes from user profile; no investor verification service found. Non-Catalyst can use generic access-request UI. |

Owners approve/reject access and collaboration requests in Dashboard. Approval creates/reuses a chat and sends a starter message. This is client-side logic; no API authorizes the workflow.

## 2. App shell and request boundaries

1. Next App Router maps src/app/**/page.tsx and route.ts files to pages/APIs.
2. Root layout wraps every route with AuthProvider, Navbar, main content, and Footer.
3. AuthProvider listens for Firebase Auth state. It then listens to users/{uid} for the user profile and mode. A six-second timeout lets the app proceed as signed out if auth initialization stalls.
4. Most product screens are client components and issue Firestore/Storage requests from the browser.
5. Intelligence is the exception: browser obtains a Firebase ID token; API handlers verify it via Firebase Admin, validate payloads, and use Admin Firestore. The analyze endpoint calls Groq server-side.
6. Test-case synchronization has a separate Next route that writes to Notion. News calls rss2json from the browser. Map loads Leaflet dynamically with SSR disabled and requests map tiles.

## 3. Route inventory

| URL | User-facing function | Auth behavior and key dependencies |
| --- | --- | --- |
| / | Public landing or signed-in swipe feed; swipe right saves, left skips; counts and view increment. | Public. Reads ideas/savedIdeas/likes/users/siteStats. Catalyst gets investor items. |
| /about, /careers, /privacy | Static information. | Public. |
| /login | Email/password sign-in, then navigates home. | Firebase Auth. |
| /signup | Create account; check username; write initial profile/mode. | Firebase Auth + Firestore. |
| /forgot-password | Send reset email. | Firebase Auth. |
| /auth/action | Handle email action links including password reset. | Firebase Auth. |
| /create | Create idea or problem; geolocation; category; description; idea-only visibility/status/GitHub/linked problem; first version snapshot. | UI requires sign-in; direct Firestore; location required at submission. |
| /idea/[id] | Detail, linked problem, visibility, version timeline, discussions, collaboration/access, save/share/message/report. Owner can refine and manage team. | Reads via client Firebase. Access depends on Rules plus client rendering. |
| /dashboard | Inbound requests, own portfolio, approved collaborations, NDA audit panel; approve/reject. | Redirects signed-out user to login. Client Firestore. |
| /saved | List saved ideas, open detail, message authors. | Login UI; client Firestore. |
| /map | Global/city/nearby controls, radius, idea/problem markers, clusters, heatmap and previews. | No auth redirect; Catalyst visibility filter; browser-only Leaflet. |
| /leaderboard | Rank up to 100 users by selected metric. | Public page source; reads user profiles. |
| /user/[username] | Public profile/ideas; own profile edit name/bio/mode and delete; message another profile. | Owner check compares UID; client Firestore/Auth. |
| /messages | Realtime chat list and counterpart profile summaries. | No page redirect; data loads when signed in. |
| /messages/[chatId] | Load latest 100 messages, send, update latest-message summary. | Requires user in message handler; Rules must enforce participant membership. |
| /intelligence | Generate/edit/regenerate/save/load analysis. | Signed-in UI and token-verified APIs; Groq. |
| /news | TechCrunch AI RSS via rss2json. | Public; browser external fetch. |

Navbar links to /settings, but no settings page was found. migrate and migrate-bio are directories without page.tsx, thus no evidenced public route.

### API routes

| Endpoint | Behavior | Identity and data |
| --- | --- | --- |
| /api/intelligence/analyze POST | Validate 30–12000 characters; full or one-section generation; validate model JSON. | Firebase bearer token; in-memory cap 10 per user per hour; Groq. |
| /api/intelligence GET/POST | List, create, or update saved analyses. | Firebase bearer token; Admin Firestore; update checks ownership. |
| /api/intelligence/[analysisId] GET/PATCH/DELETE | Read, edit, delete one analysis. | Firebase bearer token; ownership checks; Admin Firestore. |
| /api/testcases/sync POST | Create/update Notion test cases matched by title. | Requires Notion config; no caller authentication visible. |

## 4. Journeys and data changes

### Signup, session, profile

- Signup creates Firebase Auth identity, checks username, then writes users/{uid} with profile values, role mode, country/bio and initial reputation fields.
- AuthProvider exposes user, userMode, userData, loading, signOut and updateUserMode. Profile listener changes update global UI.
- Profile page finds username (lowercase query), with document-ID fallback for older users; fetches authored ideas. Owner edits name/bio/mode or deletes account.
- The public profile idea query filters by author but does not visibly filter by visibility. If Firebase Rules allow that query, profile idea cards may expose metadata for restricted/investor ideas even when detail text is gated. Confirm rules and intended public profile behavior.
- Account deletion currently loops over authored top-level idea docs, deletes the user doc, then deletes Auth user. This page does not visibly remove versions subcollections, requests, saved records, reports, comments/questions, chats, Storage objects, or Intelligence analyses.

### Authoring and evolution

- Create loads up to 20 problems for linking, gets geolocation, maps location to nearest predefined city, and stores geohash.
- Local spam filter checks title and description.
- Problem record: title, description, category, owner UID, createdAt, status=open, location.
- Idea record: title, idea text, category, optional githubUrl/problemId, owner UID, createdAt, executionStatus, currentVersion=1, location, visibility.
- Idea and initial versions subcollection snapshot are separate writes, not a transaction.
- Refinement writes a snapshot of old title/description/status/GitHub/changelog, then updates idea and increments currentVersion. Separate writes can partially succeed.
- The idea detail's “Shift Status to Building” control is currently an alert saying status updating is locked; it does not update Firestore.
- Detail logs idea_views for signed-in visitors and increments idea views. Home feed separately increments first displayed idea's view. Confirm metric semantics if counts appear wrong.

### Discussions and uploads

- DiscussionSection realtime-subscribes to comments and questions for the idea, newest first. Signed-in users submit comments and categorized questions after local spam filter.
- QuestionItem reads answers, allows signed-in answer/reaction interactions, and uploads question image to Firebase Storage.
- No distinct role-based moderation workflow found. Rules need to enforce uploader and author rights, image constraints and reaction uniqueness.

### Collaboration, restricted access, NDA

- collaborationRequests fields: ideaId, requesterId, creatorId, pending status, message, createdAt.
- access_requests fields: userId, ideaId, pending status, timestamp.
- Dashboard enriches requests by reading user and idea docs, then updates status to approved/rejected. Approval opens/reuses chat and writes welcome/grant message.
- Dashboard queries access requests and NDA rows only for the first ten owned idea IDs (myIdeaIds.slice(0, 10)); an owner's later ideas can be absent from these panels.
- Idea detail also renders TeamManagement, which separately fetches collaboration requests and permits approval/rejection; there are two approval surfaces.
- nda_acceptance records userId, ideaId, timestamp. idea_views records userId, ideaId, timestamp.
- Dashboard audit panel fetch found NDA records; it defines view/access log types but the reviewed query does not populate those types.

### Messaging

- Chat doc: participants, updatedAt, lastMessage, lastMessageSender, createdAt.
- getOrCreateChat scans chats containing first UID then searches for second UID; creates if missing. No transaction or deterministic ID prevents race duplicates.
- Message subcollection doc: senderId, text, timestamp. sendMessage writes message and parent chat summary separately.
- Inbox listens to chats sorted by updatedAt. Chat page subscribes to latest 100 messages. Rules must validate membership and sender identity on every read/write.

### Discovery and map

- Home reads public ideas; Catalyst adds investor. Saved and liked idea IDs are removed. It enriches first 20 feed items with author profile data.
- Map fetches ideas by visibility and public problems, enriches authors/trust, and applies city/radius filtering client-side. Default center Bangalore; nearby uses browser geolocation.
- Heat zones group points into geohash precision-4 cells; score is itemCount*10 + engagementScore + likesCount + views; cells with fewer than two points are hidden.
- Leaflet marker clustering, heat layer, preview card and external tiles.

### Search, leaderboard, saves

- Global search queries ideas/users and navigates to detail/profile.
- Leaderboard reads at most 100 user profiles, sorted by selected numeric metric.
- savedIdeas has userId, ideaId, createdAt. Feed exclusion also queries likes; no like writer found in main source scan, so verify whether it is legacy or another flow.

## 5. Source module inventory

This index covers the application source files found under src (excluding generated/build output). It is intended to make tracing easier; low-level UI primitives are grouped together.

### Application routes and shared layout

| Source | Responsibility |
| --- | --- |
| app/layout.tsx | Root metadata, font, global stylesheet, AuthProvider/Navbar/Footer shell |
| app/page.tsx | Public landing and signed-in discovery feed |
| app/about/page.tsx, careers/page.tsx, privacy/page.tsx | Informational content |
| app/login/page.tsx, signup/page.tsx, forgot-password/page.tsx, auth/action/page.tsx | Firebase email/password account lifecycle |
| app/create/page.tsx | Idea/problem authoring |
| app/idea/[id]/page.tsx | Idea detail, visibility, timeline, reports, NDA/access/team interactions |
| app/dashboard/page.tsx | Owner studio, inbound requests, portfolio, audit and collaborations |
| app/saved/page.tsx | Saved ideas |
| app/map/page.tsx, map/layout.tsx, map/map.css | Map route, metadata, Leaflet layout styles |
| app/leaderboard/page.tsx | User ranking |
| app/user/[username]/page.tsx | Public profile and owner profile management |
| app/messages/page.tsx, messages/[chatId]/page.tsx | Chat inbox and conversation |
| app/intelligence/page.tsx | AI analysis studio |
| app/news/page.tsx | RSS-based AI news view |
| app/api/intelligence/route.ts | List/create/update saved analyses |
| app/api/intelligence/[analysisId]/route.ts | Read/update/delete one analysis |
| app/api/intelligence/analyze/route.ts | Authenticated Groq generation |
| app/api/testcases/sync/route.ts | Notion test-case upsert |
| app/globals.css, app/icon.png | Global styling and app icon |

The tree also contains directories named app/messages/[chatId and app/user/[username without a closing bracket, in addition to the properly bracketed dynamic route directories. Review these as separate paths; this document does not assume their purpose.

### Shared components

| Source | Responsibility |
| --- | --- |
| components/Navbar.tsx | Navigation, search entry, profile dropdown, sign-in/out actions |
| components/Footer.tsx | Shared footer links |
| components/PublicLanding.tsx | Signed-out landing content |
| components/SwipeCard.tsx, PreviewSwipeCard.tsx | Signed-in and public preview swipe cards |
| components/GlobalSearch.tsx | Idea and user search |
| components/DiscussionSection.tsx | Realtime comments/questions and submission |
| components/QuestionItem.tsx | Question display, answers, upvotes, image upload |
| components/TeamManagement.tsx | Owner-side collaboration request review |
| components/SoftNDAModal.tsx | Soft NDA acceptance UI |
| components/ReportModal.tsx | Report form |
| components/RefineIdeaModal.tsx | Owner idea revision/version creation |
| components/Map/InzlyMap.tsx | Map reads, filters, markers, previews and geolocation |
| components/Map/FilterBar.tsx | Global/city/nearby/radius and layer controls |
| components/Map/HeatmapLayer.tsx | Leaflet heat overlay |
| components/Map/IdeaPreviewCard.tsx | Selected map item details and messaging |
| components/AppLoading.tsx, BrandMark.tsx, icons.tsx | Loading, brand, custom icons |
| components/ui/button.tsx, card.tsx, dialog.tsx, input.tsx, label.tsx, select.tsx, tabs.tsx, textarea.tsx | Shared Base UI / styled control wrappers |

### Libraries and server helpers

| Source | Responsibility |
| --- | --- |
| lib/firebase.ts | Firebase client app/Auth/Firestore/Storage initialization |
| lib/AuthContext.tsx | Global client auth/profile/mode state |
| lib/messaging.ts | Chat create/find, message writes, realtime subscriptions |
| lib/geoUtils.ts | Geohash, geolocation, city/radius math, hot-zone scoring, map types |
| lib/filter.ts | Local spam/content filter |
| lib/constants.ts | Static constants, including curated AI news fallback/content |
| lib/utils.ts | Tailwind class merging helper |
| lib/intelligence.ts | Shared AI analysis Zod schema, fields, defaults, labels |
| lib/server/firebase-admin.ts | Firebase Admin initialization and ID-token verification |
| lib/server/intelligence.ts | Analysis input schema, prompt, response parser, rate limiter, ownership helper |
| lib/server/intelligence.test.ts | Unit tests for server Intelligence helpers/schema |
| types/index.ts | Shared user/idea/location/mode TypeScript types |

### Operational scripts and project notes

These scripts are outside the request runtime. They seed or mutate Firestore/Notion and should be treated as maintenance tools, not app features.

| File | Observed purpose |
| --- | --- |
| scripts/credentials.example.js | Firebase config template |
| scripts/seed-ideas.mjs, seed-v2.mjs | Seed user profiles and idea records |
| scripts/seed-map-ideas.mjs | Backfill locations on existing ideas using Admin Firestore |
| scripts/push-district-ideas.mjs | Add location-targeted idea records using Admin SDK |
| scripts/clear-db.mjs | Delete documents from main Firestore collections; destructive |
| scripts/add-test-cases.mjs, push-20-tests.mjs, push-20-more-tests.mjs, push-basic-25-tests.mjs, push-map-tests.mjs | Push test cases into Notion |
| scripts/update-notion-schema.mjs | Update Notion test database schema |
| Tracker/Day1.md through Day13.md | Dated project progress notes |
| README.md | Product overview, setup and roadmap |
| package.json, next.config.ts, tsconfig.json, eslint.config.mjs, vitest.config.ts | Runtime/build/lint/typecheck/test configuration |

There is a local credentials.js beside the template in the workspace; its contents were not read or copied into this report.

## 6. Data model map

| Firestore path | Purpose | Main code paths |
| --- | --- | --- |
| users/{uid} | Profile, persona, username, country, bio, reputation | Signup/profile/AuthContext/feed/map/dashboard/search |
| ideas/{id} | Idea content, owner, visibility, status/version/location/metrics | Create/refine/home/map/detail/dashboard/profile |
| ideas/{id}/versions/{versionId} | History snapshots/changelog | Create/refine/detail timeline |
| problems/{id} | Problem, owner, status, location | Create/map/linked detail |
| savedIdeas | Saved relation | Home/detail/saved/feed |
| likes | Like records/feed exclusion | Reader found; writer not located |
| comments | Idea feedback | DiscussionSection |
| questions | Idea objections | DiscussionSection |
| answers | Question replies | QuestionItem |
| chats/{id} | Participants and latest message summary | Messaging helper/chat UI |
| chats/{id}/messages | Transcript | Messaging helper/chat UI |
| collaborationRequests | Join requests/status | Idea detail/TeamManagement/dashboard |
| access_requests | Restricted access/status | Idea detail/dashboard |
| nda_acceptance | NDA audit | Idea detail/dashboard |
| idea_views | View audit | Idea detail |
| reports | Idea/user reports | Idea detail |
| siteStats/globals | Visitor count | Home |
| intelligenceAnalyses/{id} | Saved AI analysis/version/owner | Admin API |

Firebase Storage is used for question images. Notion is an external database.

## 7. Things to investigate when something breaks

1. **Rules first:** product pages use browser Firestore/Storage SDK directly. No rules files were found. A permission or query-constraint failure can affect feed, discussion, requests, team, chat and uploads.
2. **Catalyst trust:** mode is read from mutable profile, not verified server claims. Confirm rules prevent a user from self-changing mode to access investor ideas. Client-side filtering is not a security boundary.
3. **Malformed route siblings:** the filesystem contains literal folders [chatId and [username alongside intended [chatId] and [username] folders. Inspect whether accidental and whether they alter build/route discovery.
4. **Notion endpoint exposure:** test-case sync performs external writes without visible caller authentication; validate intended exposure.
5. **AI rate cap:** module-level Map resets on restart and differs across server instances.
6. **Admin credential setup:** Firebase Admin falls back to project-ID-only app when service-account credentials absent; deployed token verification requires default credentials to be available.
7. **Partial commits:** idea/version, refine snapshot/update, message/chat summary, approval/chat/welcome and Auth/profile are multiple writes.
8. **Scale and caps:** Dashboard uses only first ten owned idea IDs in some Firestore in-queries; home/profile enrich related data with additional reads; map filters broad client reads.
9. **Name/schema drift:** collection/status strings are distributed across files; underscores and camelCase both exist. Check seeds and Rules for consistent paths and fields.
10. **Chat duplication:** getOrCreateChat is a query-then-create and can race.
11. **Profile delete cleanup:** deletion does not visibly clean references, subcollections or Storage.
12. **Missing navigation target:** Settings is linked but page not found in src/app.

Additional concrete gaps visible in source:

- Profile metadata visibility: public profile fetches all ideas for a user without a visibility filter. If Rules permit, restricted/investor titles and metadata may appear there.
- Dashboard truncation: owner access/NDA queries use only the first ten idea IDs.
- UI stubs: execution status “Shift Status to Building” only alerts; home visitor increment only occurs when siteStats/globals already exists.

## 8. Incident tracing index

| Symptom | Files/boundaries |
| --- | --- |
| Feed wrong/empty by role | src/app/page.tsx, SwipeCard.tsx, AuthContext.tsx, ideas Rules |
| Create/location failure | src/app/create/page.tsx, geoUtils.ts, filter.ts, Firestore Rules |
| Restricted content / NDA issue | src/app/idea/[id]/page.tsx, SoftNDAModal.tsx, dashboard, Firestore Rules |
| Request/approval issue | idea detail, TeamManagement.tsx, dashboard, messaging.ts |
| Discussion/upload issue | DiscussionSection.tsx, QuestionItem.tsx, Firestore/Storage Rules/indexes |
| Chat issue | messaging.ts, messages pages, chat Rules/indexes |
| Map issue | InzlyMap.tsx, HeatmapLayer.tsx, geoUtils.ts, geolocation/tiles |
| Intelligence issue | intelligence/page.tsx, API routes, firebase-admin.ts, server/intelligence.ts, Groq |
| Notion issue | api/testcases/sync/route.ts, Notion schema and config |
| Profile issue | user/[username]/page.tsx, Auth, Rules and cleanup expectations |

## Review limits

Static source review only. No test/build, production database, deployed Rules, credentials, logs, or external provider was exercised. The working tree already had uncommitted changes; this expanded reference does not edit those code changes.
