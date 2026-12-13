# Inzly architecture and current fault leads

**Snapshot reviewed:** 13 December 2026
**Scope:** repository source under `src/`, package/configuration, and the checked-in Next.js 16.2.1 documentation shipped in `node_modules/next/dist/docs/`. This describes the code present in the working tree, including uncommitted changes. It does not claim production infrastructure or Firebase rules that are not in this repository.

![Inzly runtime architecture](architecture.svg)

Editable diagram source: [architecture.mmd](architecture.mmd).

## How a request becomes a feature

1. Next.js App Router maps `src/app/**/page.tsx` into pages. `src/app/layout.tsx` wraps them in the client-side `AuthProvider`, global `Navbar`, and `Footer`. Pages and interactive features are overwhelmingly client components, so they fetch and mutate data after hydration.
2. Firebase client initialization in `src/lib/firebase.ts` exposes Auth, Firestore, and Storage. `AuthContext` observes Firebase Auth and listens to `users/{uid}` for profile/mode changes. Most product pages use this client SDK directly; access control for those reads and writes therefore depends on Firebase Security Rules, which are not present in this repository.
3. The AI Intelligence feature calls `/api/intelligence/analyze`, `/api/intelligence`, and `/api/intelligence/[analysisId]`. These handlers validate with Zod, verify Firebase ID tokens via Firebase Admin, and read/write `intelligenceAnalyses`; generation calls Groq from the server.
4. A second server integration, `/api/testcases/sync`, writes test cases to Notion. News fetches RSS through rss2json from the browser. The map is dynamically loaded without SSR because Leaflet requires a browser.

## Main user journeys

| Journey | UI and orchestration | Data / external services |
| --- | --- | --- |
| Discover ideas | `/` loads public ideas (plus investor-visible ideas for catalyst mode), filters saved/liked items, enriches with author profiles, and renders swipe cards or public landing. | Firestore `ideas`, `users`, `savedIdeas`, `likes`, `siteStats` |
| Publish and manage | `/create` creates idea/problem documents; `/dashboard` lists authored ideas, collaboration/access/NDAs, and approved collaborations. | Firestore `ideas`, `problems`, `collaborationRequests`, `access_requests`, `nda_acceptance`; chat helpers |
| Discuss and collaborate | Idea page discussion listens to comments/questions. Team controls create/approve requests and can create chat threads. | Firestore comments/questions, collaboration collections, chats; Storage for question images |
| Messages | Inbox and chat routes listen for chat/message updates; sending creates a message then updates parent chat metadata. | Firestore `chats/{chatId}` and `chats/{chatId}/messages` |
| Map discovery | `/map` loads Leaflet client-only; map fetches public ideas and problems, applies location/radius filters, draws markers and a client-computed heat layer. | Firestore `ideas`, `problems`, `users`; browser geolocation; Leaflet tile service |
| AI validation | `/intelligence` obtains a Firebase ID token, requests Groq analysis, saves/loads/edits it. | Next route handlers, Firebase Admin Auth/Firestore, Groq API; `intelligenceAnalyses` |
| Auth/profile | `/login`, `/signup`, `/forgot-password`, profile pages; global context maintains session and user document. | Firebase Authentication and Firestore `users` |

## Runtime boundaries and data ownership

- **Browser-owned paths:** most product reads and writes use Firebase Web SDK directly. UI filtering is not a security boundary. Actual authorization for these paths is external to this codebase and should be confirmed in deployed Firestore/Storage Rules.
- **Server-owned paths:** Intelligence routes verify bearer tokens and use Admin Firestore. They are the clearest explicit server-side authorization boundary in this repository.
- **External dependencies:** Firebase Auth/Firestore/Storage, Groq, Notion, rss2json, and map tiles. Failures in any can appear as feature failures; the app has no shared service abstraction or centralized observability layer visible here.
- **Types:** `src/types/index.ts` models user and idea basics; map types live separately in `src/lib/geoUtils.ts`; Intelligence has its own Zod schema in `src/lib/intelligence.ts`. Several collections are represented by inline shapes rather than one shared schema.

## Architecture diagram

The SVG is the image version; the Mermaid source is easier to edit. Arrows indicate the dominant data flow, not every individual call.

## Initial fault leads to investigate

These are code-backed leads, ordered by potential to explain broad or hard-to-reproduce failures. They are not confirmed incidents.

1. **Dynamic route directories have malformed siblings.** Alongside `src/app/messages/[chatId]/page.tsx` and `src/app/user/[username]/page.tsx`, the tree contains directories literally named `[chatId` and `[username` (without closing bracket), each with a page file. The intended dynamic segment is the closed-bracket form under Next.js conventions. Determine whether these are accidental duplicate work or are confusing route discovery/build behavior. Check them with literal filesystem paths before moving/removing anything.
2. **Browser-to-Firestore permissions are not reviewable here.** Feed visibility, saved items, comments, questions, collaboration approval, chat membership, and uploads rely on client SDK requests. A missing/incorrect Firestore or Storage rule can break these flows or allow unintended access. No `firestore.rules`, Storage rules, or Firebase deployment config was found in the repository inventory.
3. **Notion sync has no visible caller authentication.** `POST /api/testcases/sync` accepts a request body and performs Notion create/update operations without verifying a user or shared secret. It also trusts loosely typed test-case fields. Verify exposure and expected caller before treating it as intended.
4. **AI rate limit is process-local.** `recentRequests` is a module-level `Map` in `src/lib/server/intelligence.ts`; limits reset on process restart and are independent per server instance. Serverless/multi-instance deployment can make the effective cap inconsistent.
5. **Firebase Admin credentials may be deployment-sensitive.** The Admin initializer falls back to project-ID-only initialization when service-account credentials are absent. Token verification then requires an available default credential in the runtime. Confirm the deployed environment provides one; local `.env.local` contents were intentionally not read into this document.
6. **Client-side query fan-out and stale states.** The home feed and dashboard load batches then enrich records with additional reads. Dashboard query caps `ideaIds` to ten for some `in` queries. Map data is fetched and filtered client-side. These can lead to latency, indexes/permission errors, or incomplete displays at scale.
7. **Data names/statuses are spread across pages.** Product collection names include both `access_requests` and `nda_acceptance` underscore forms alongside camelCase collections. Validate that writers and readers agree on names/status literals and migration history; a mismatch can look like records disappearing.
8. **Chat creation can race.** `getOrCreateChat` queries chats containing one participant, then creates a document when no match exists. Concurrent requests can create duplicate chats because no deterministic ID or transaction enforces uniqueness.

## Suggested debugging sequence

1. Capture one failing user action, route, timestamp, account role, browser console/network error, and any server log. Identify the exact collection/document and operation.
2. Reproduce with that account and inspect Firebase Auth state, Firestore/Storage Rules evaluation, required indexes, and document shape.
3. For an API failure, inspect status/body and correlate the route handler and external provider response. For AI, separately check Firebase Admin credentials, Groq configuration/quota, and response-schema parsing.
4. Resolve the route tree ambiguity and run the normal build only after deciding which malformed siblings are intentional. Compare route output to the intended URLs.
5. Trace writes and reads for the failing collection end to end, including older seed/migration scripts and deployed rules.

## Repository map

- `src/app`: page routes, root/map layouts, and API route handlers.
- `src/components`: shared navigation, cards, collaboration/discussion UI, map layers, and primitive controls.
- `src/lib`: Firebase clients, auth state, messaging, filtering, geo helpers, and shared types/schemas.
- `src/lib/server`: Firebase Admin bootstrap and Intelligence validation/rate-limit/prompt/response parsing.
- `scripts`: seed, migration, and test-data utilities. These can alter remote data; inspect the target project before running them.
- `Tracker`: progress notes; `README.md`: product overview and setup notes.

## Review limits

For the expanded role matrix, route-by-route inventory, feature data flows, collection map, and incident tracing index, see [Detailed architecture and permissions](architecture-details.md) and the [role access diagram](role-access.svg).

This was a static source review, not an end-to-end production trace. No tests, build, lint, Firebase project, deployed rules, cloud logs, or external service was exercised. The working tree already contained uncommitted changes (including package files, Intelligence routes/UI, a Notion sync edit, and `project_structure.txt`); this review did not modify those changes.
